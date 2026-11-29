/**
 * tfjs-voice.js - on-device "help" keyword detection for RakshaSakhi.
 * Needs /js/vendor/tf.min.js and /js/vendor/speech-commands.min.js loaded BEFORE this file.
 */
const VoiceTrigger = (() => {
  // ---- Tunable settings ----
  const MODEL_URL = '/assets/model/model.json';
  const METADATA_URL = '/assets/model/metadata.json';
  const EXAMPLES_URL = '/assets/model/help-examples.bin';
  const KEYWORD = 'help';
  const THRESHOLD = 0.68;      // balanced sensitivity for reliable "help" detection
  const COOLDOWN_MS = 10000;   // ignore repeat triggers for this long
  const OVERLAP_FACTOR = 0.75; // ~4 checks/sec (~250 ms hop) for fast response
  // Require N consecutive frames >= THRESHOLD before firing SOS.
  // Tradeoff: 2 frames cuts single-frame false positives (coughs, claps, background spikes)
  // at the cost of ~250 ms extra latency (one hop at overlapFactor 0.75). Set to 1 for zero extra delay.
  const CONSECUTIVE_FRAMES = 2;
  const FALLBACK_TRAIN_EPOCHS = 8;
  const RETRY_DELAYS_MS = [1000, 3000, 10000];

  let recognizer = null;
  let ready = false;
  let listening = false;
  let active = false;
  let listenState = 'idle'; // 'idle' | 'starting' | 'listening' | 'stopping'
  let sessionId = 0;
  let lastFire = 0;
  let consecutiveHits = 0;
  let callbacksAfterStop = 0;
  let preparingPromise = null;
  let stopPromise = null;
  const events = [];

  function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  function toAbsoluteUrl(path) {
    return new URL(path, window.location.origin).href;
  }

  async function warmUpRecognizer(rec) {
    if (typeof tf === 'undefined' || !rec || typeof rec.modelInputShape !== 'function') return;
    const inputShape = rec.modelInputShape();
    if (!Array.isArray(inputShape) || inputShape.length !== 4) return;
    const dummy = tf.zeros([1, inputShape[1], inputShape[2], inputShape[3]]);
    try {
      if (typeof rec.recognize === 'function') {
        await rec.recognize(dummy);
      }
    } finally {
      tf.dispose(dummy);
    }
  }

  async function loadPretrainedModel(onStatus) {
    onStatus('Loading voice model…');
    const customRecognizer = speechCommands.create(
      'BROWSER_FFT',
      undefined,
      toAbsoluteUrl(MODEL_URL),
      toAbsoluteUrl(METADATA_URL)
    );
    await customRecognizer.ensureModelLoaded();

    const labels = customRecognizer.wordLabels();
    if (!Array.isArray(labels) || !labels.includes(KEYWORD)) {
      throw new Error('Pre-trained model metadata does not include "' + KEYWORD + '"');
    }

    onStatus('Warming up…');
    await warmUpRecognizer(customRecognizer);
    return customRecognizer;
  }

  async function loadFallbackTransferModel(onStatus) {
    onStatus('Loading voice model…');
    const baseRecognizer = speechCommands.create('BROWSER_FFT');
    await baseRecognizer.ensureModelLoaded();
    const transfer = baseRecognizer.createTransfer('rakshasakhi-help');

    const res = await fetch(EXAMPLES_URL);
    if (!res.ok) {
      throw new Error('help-examples.bin not found at ' + EXAMPLES_URL);
    }
    transfer.loadExamples(await res.arrayBuffer(), false);
    await transfer.train({ epochs: FALLBACK_TRAIN_EPOCHS });

    const labels = transfer.wordLabels();
    if (!Array.isArray(labels) || !labels.includes(KEYWORD)) {
      throw new Error('Fallback model does not include "' + KEYWORD + '"');
    }

    onStatus('Warming up…');
    await warmUpRecognizer(transfer);
    return transfer;
  }

  async function prepareOnce(onStatus) {
    try {
      return await loadPretrainedModel(onStatus);
    } catch (pretrainedErr) {
      console.warn(
        '[VoiceTrigger] Failed to load pre-trained model from ' + MODEL_URL +
        ' — falling back to runtime training from ' + EXAMPLES_URL + ':',
        pretrainedErr
      );
      return await loadFallbackTransferModel(onStatus);
    }
  }

  async function prepare(onStatus = () => {}) {
    if (ready && recognizer) {
      onStatus('Ready');
      return;
    }
    if (preparingPromise) return preparingPromise;

    preparingPromise = (async () => {
      const t0 = performance.now();
      let lastErr = null;
      try {
        for (let attempt = 0; attempt <= RETRY_DELAYS_MS.length; attempt++) {
          try {
            recognizer = await prepareOnce(onStatus);
            ready = true;
            const elapsed = Math.round(performance.now() - t0);
            console.log('[VoiceTrigger] prepare took ' + elapsed + ' ms');
            onStatus('Ready');
            return;
          } catch (err) {
            lastErr = err;
            if (attempt < RETRY_DELAYS_MS.length) {
              const delay = RETRY_DELAYS_MS[attempt];
              console.warn(
                '[VoiceTrigger] prepare attempt ' + (attempt + 1) + ' failed; retrying in ' + delay + ' ms:',
                err
              );
              await sleep(delay);
            }
          }
        }
        throw lastErr;
      } finally {
        preparingPromise = null;
      }
    })();

    return preparingPromise;
  }

  async function resumeRecognizerAudioContext() {
    try {
      const extractor = recognizer && recognizer.audioDataExtractor;
      const existingCtx =
        (extractor && (extractor.audioContext || extractor.audioCtx)) ||
        (recognizer && (recognizer.audioCtx || recognizer.audioContext));
      if (existingCtx && existingCtx.state === 'suspended' && typeof existingCtx.resume === 'function') {
        await existingCtx.resume();
      }
    } catch (e) {
      console.warn('[VoiceTrigger] AudioContext resume notice:', e);
    }
  }

  async function releaseRecognizerAudioHardware() {
    const ext = recognizer && recognizer.audioDataExtractor;
    if (!ext) return;
    try {
      if (ext.stream && typeof ext.stream.getTracks === 'function') {
        ext.stream.getTracks().forEach((track) => {
          try { track.stop(); } catch (e) { /* ignore */ }
        });
        ext.stream = null;
      }
    } catch (e) {
      console.warn('[VoiceTrigger] MediaStreamTrack stop notice:', e);
    }
    try {
      const ctx = ext.audioContext || ext.audioCtx;
      if (ctx && ctx.state !== 'closed' && typeof ctx.close === 'function') {
        await ctx.close();
      }
    } catch (e) {
      console.warn('[VoiceTrigger] AudioContext close notice:', e);
    }
  }

  async function start({ onStatus = () => {}, onTrigger = () => {} } = {}) {
    if (listenState === 'starting' || listenState === 'listening') return;
    if (listenState === 'stopping' && stopPromise) {
      await stopPromise;
    }
    if (listenState !== 'idle') return;

    const startT0 = performance.now();
    const startSession = ++sessionId;
    listenState = 'starting';
    active = true;

    try {
      await prepare(onStatus);
    } catch (err) {
      listenState = 'idle';
      active = false;
      throw err;
    }

    if (!active || startSession !== sessionId || listenState !== 'starting') {
      listenState = 'idle';
      return;
    }

    const labels = recognizer.wordLabels();
    const keywordIdx = labels.indexOf(KEYWORD);
    if (keywordIdx < 0) {
      listenState = 'idle';
      active = false;
      throw new Error('Label "' + KEYWORD + '" not found in model');
    }

    await resumeRecognizerAudioContext();
    if (!active || startSession !== sessionId || listenState !== 'starting') {
      listenState = 'idle';
      return;
    }

    listening = true;
    consecutiveHits = 0;
    let loggedFirstFrame = false;
    const token = sessionId;

    try {
      await recognizer.listen(result => {
        if (!active || !listening || listenState !== 'listening' || token !== sessionId) {
          callbacksAfterStop += 1;
          console.warn('[VoiceTrigger] callbacksAfterStop:', callbacksAfterStop);
          return;
        }
        if (!loggedFirstFrame) {
          loggedFirstFrame = true;
          console.log(
            '[VoiceTrigger] start -> first listening frame took ' +
            Math.round(performance.now() - startT0) + ' ms'
          );
        }

        const score = result.scores[keywordIdx];
        if (score > 0.35) {
          console.log('[VoiceTrigger] score for "' + KEYWORD + '":', Number(score.toFixed(3)));
        }

        if (score >= THRESHOLD) {
          consecutiveHits += 1;
        } else {
          consecutiveHits = 0;
        }

        const now = Date.now();
        if (consecutiveHits >= CONSECUTIVE_FRAMES && now - lastFire > COOLDOWN_MS) {
          if (!active || !listening || listenState !== 'listening' || token !== sessionId) return;
          lastFire = now;
          consecutiveHits = 0;
          const evt = { score: Number(score.toFixed(3)), time: new Date(now).toISOString() };
          events.push(evt);
          console.log('[VoiceTrigger] "' + KEYWORD + '" detected', evt);
          onTrigger(evt);
        }
      }, {
        probabilityThreshold: 0.35,
        overlapFactor: OVERLAP_FACTOR,
        invokeCallbackOnNoiseAndUnknown: true
      });
    } catch (err) {
      listening = false;
      active = false;
      listenState = 'idle';
      await releaseRecognizerAudioHardware();
      throw err;
    }

    if (token !== sessionId || !active || listenState !== 'starting') {
      await stop();
      return;
    }

    listenState = 'listening';
    onStatus('Listening for "' + KEYWORD + '"');
  }

  function stop() {
    if (listenState === 'idle') return Promise.resolve();
    if (listenState === 'stopping' && stopPromise) return stopPromise;

    // 1. Flip flags and increment sessionId FIRST so any in-flight callback exits on line 1
    listenState = 'stopping';
    listening = false;
    active = false;
    consecutiveHits = 0;
    sessionId++;

    stopPromise = (async () => {
      try {
        if (recognizer && typeof recognizer.isListening === 'function' && recognizer.isListening()) {
          await recognizer.stopListening();
        }
      } catch (e) {
        console.warn('[VoiceTrigger] stopListening notice:', e);
      } finally {
        await releaseRecognizerAudioHardware();
        listening = false;
        active = false;
        listenState = 'idle';
        stopPromise = null;
        console.log('[VoiceTrigger] stopped; callbacksAfterStop=' + callbacksAfterStop);
      }
    })();

    return stopPromise;
  }

  return {
    preload: (onStatus = () => {}) => prepare(onStatus),
    start,
    stop,
    isListening: () => listening,
    isReady: () => ready,
    events
  };
})();

const CACHE_NAME = 'rakshasakhi-v2';

const CORE_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/css/style.css',
  '/js/app.js',
  '/js/tfjs-voice.js',
  '/js/vendor/tf.min.js',
  '/js/vendor/speech-commands.min.js',
  '/assets/audio/siren.mp3',
  '/assets/hero_illustration.png',
  '/assets/icons/main_page.png'
];

// Model files are precached individually so SW install still succeeds
// even before the one-time dev export step populates model.json / weights / metadata.
const MODEL_ASSETS = [
  '/assets/model/model.json',
  '/assets/model/model.weights.bin',
  '/assets/model/metadata.json',
  '/assets/model/help-examples.bin'
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      await cache.addAll(CORE_ASSETS);
      await Promise.allSettled(
        MODEL_ASSETS.map((url) =>
          cache.add(url).catch((err) => {
            console.warn('[SW] Optional precache skipped:', url, err);
          })
        )
      );
    })
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Never cache API calls
  if (url.pathname.startsWith('/api/')) {
    event.respondWith(fetch(request));
    return;
  }

  // Stale-while-revalidate for HTML / navigation requests
  const isHtml =
    request.mode === 'navigate' ||
    url.pathname === '/' ||
    url.pathname === '/index.html';

  if (isHtml) {
    event.respondWith(
      caches.open(CACHE_NAME).then(async (cache) => {
        const cached = await cache.match(request);
        const networkPromise = fetch(request)
          .then((response) => {
            if (response && response.ok) {
              cache.put(request, response.clone());
            }
            return response;
          })
          .catch(() => null);

        return cached || (await networkPromise) || (await cache.match('/index.html'));
      })
    );
    return;
  }

  // Cache-first for static assets (JS, CSS, vendor libs, model files, audio, images)
  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((response) => {
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        }
        return response;
      });
    })
  );
});

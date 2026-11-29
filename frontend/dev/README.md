# RakshaSakhi Voice Model — Train & Export Guide (Dev Only)

`train-export.html` is a developer-only utility used **once** to train the `"help"` transfer-learning model from `/assets/model/help-examples.bin` and export the self-contained weights so end users never have to download the base model or train on their device.

> **Note:** This page is intentionally **not linked** anywhere in the RakshaSakhi app UI.

## Steps to Train & Export

1. Start the FastAPI backend (which serves `frontend/` at `/`):
   ```bash
   uvicorn backend.main:app --reload
   ```
2. Open `http://localhost:8000/dev/train-export.html` in Chrome or Edge.
3. Click **1. Load Examples & Train** (default: 25 epochs, 0.2 validation split).
   - Watch the training log for `loss`, `acc`, `val_loss`, and `val_acc`.
   - Verify the **Labels** list includes `help`.
4. (Optional) Click **Start Test Listen** and say `"help"` to verify live detection accuracy before exporting. Click **Stop** when done.
5. Click **2. Export Model & Metadata**. Your browser will download three files:
   - `model.json`
   - `model.weights.bin`
   - `metadata.json`
6. Move/copy those three files into:
   ```
   frontend/assets/model/
   ├── model.json
   ├── model.weights.bin
   ├── metadata.json
   └── help-examples.bin   (keep as fallback)
   ```
7. Reload the main app (`http://localhost:8000/`) and check the console for `[VoiceTrigger] prepare took ... ms` with zero requests to `storage.googleapis.com` or `cdn.jsdelivr.net`.

---

## Human-in-the-Loop Feedback Learning (Dev Tool Only)

All sample collection, detection review, and retraining happens **only** in `frontend/dev/train-export.html`. Production end-user phones always run a fixed exported model—no audio ever leaves the device and no training happens in production.

### 1. Collect & Merge Samples
1. Click **0. Load Base & Existing Examples** to load `help-examples.bin` without clearing it.
2. Record 1-second samples for `help` (recommended ≥ 60), `unknown` (recommended ≥ 120), and `_background_noise_` (recommended ≥ 30). Use the variety checklist (calm/shouting, distances, background noise, confusable words like *hello*, *yelp*, *hey*, *stop*, *hell*, coughs, claps).
3. Use **Undo Last Sample** to remove a mistaken recording, and **Export Examples (help-examples.bin)** to download the merged dataset so you can replace `frontend/assets/model/help-examples.bin`.

### 2. Review Detections & Read the Scoreboard
1. Train `v1`, then click **Start Test Listen**.
2. Whenever `"help"` reaches threshold (`0.68`), the review card asks *"Did you say 'help'?"*:
   - **✅ Correct**: stores the captured spectrogram as a confirmed `help` example (`+1` point, `TP +1`).
   - **❌ Wrong**: stores the false-trigger spectrogram as an `unknown` example (`-1` point, `FP +1`).
   - **➕ Missed "help"**: pauses listening, prompts you to say `"help"` for 1 second, and adds a fresh `help` sample (`-1` point, `FN +1`).
3. The **Evaluation Scoreboard** tracks Points, `TP`, `FP`, `FN`, Precision, Recall, and Accuracy (`TP / (TP + FP + FN)`). Points are an evaluation metric, not a reinforcement-learning reward.
4. Click **Export Session Log (CSV)** to download `timestamp, help_score, threshold, verdict, model_version` for your evaluation report.

### 3. Retrain, Compare Versions, & Export
1. Click **Retrain New Version** to train a fresh transfer head from scratch on the full accumulated dataset (original + collected + reviewed).
2. Compare the previous vs. new validation accuracy (`val_acc`). If the new version scores lower, a warning is shown and you can switch back to an earlier version in the **Active Version** dropdown before clicking **2. Export Selected Version**.
3. Note: `@tensorflow-models/speech-commands@0.5.4` does not support `classWeight` in `train()`, so false-positive `unknown` examples are added directly to the dataset without per-class loss weighting.

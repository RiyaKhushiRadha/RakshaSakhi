# 🛡️ RakshaSakhi (रक्षासखी)

An AI-assisted personal safety Progressive Web App (PWA) built to ensure rapid emergency response, seamless onboarding, automated Telegram alerts, and hands-free voice triggering.

---

## 🌟 Key Features

* **Interactive Onboarding Flow**: A multi-step wizard capturing user profile details (Name, DOB, Blood Group, and Local Area) with strict human lifespan validation.
* **Emergency Contacts & Loop**: Save and manage emergency contacts with strict 9-14 digit Telegram Chat ID validation and an infinite contact loop experience.
* **Voice-Activated SOS Trigger**: Hands-free voice trigger ("help" keyword detection using TensorFlow.js Speech-Commands) that instantly initiates the emergency SOS pipeline.
* **Instant SOS Trigger**: Dedicated SOS button (with press-and-hold or instant trigger support) that immediately activates a siren and fetches live GPS coordinates.
* **Telegram Bot Integration**: Automatically broadcasts emergency alerts with user identification and live location coordinates directly to configured Telegram contacts via the `@RakshaSakhi_Alert_Bot`.
* **Sakhi Multi-Lingual Chatbot**: AI-powered companion supporting English, Hindi, and Hinglish modes to provide mental health support, safety guidance, and emergency triage.
* **Web Audio Siren**: Built-in sound synthesis and audio playback capabilities for immediate deterrence during emergencies.

---

## 🛠️ Tech Stack

* **Backend**: Python, FastAPI, Uvicorn, LangChain LLM orchestration.
* **Frontend**: HTML5, Modern CSS3, JavaScript, TensorFlow.js (Voice Detection PWA architecture).
* **Alerts & Location**: Telegram Bot API, HTML5 Geolocation API.
* **Testing & Quality**: Pytest framework for comprehensive automated test suites.

---

## 🚀 Getting Started Locally

1. **Clone the Repository**:
   ```bash
   git clone [https://github.com/RiyaKhushiRadha/RakshaSakhi.git](https://github.com/RiyaKhushiRadha/RakshaSakhi.git)
   cd RakshaSakhi

## Set up Virtual Environment & Dependencies:
python -m venv venv
source venv/bin/activate  # On Windows use: venv\Scripts\activate
pip install -r requirements.txt

## Run the FastAPI Backend:
cd backend
uvicorn main:app --reload
```

---

## 🎙️ Voice Trigger ("help" Keyword Detection)

RakshaSakhi detects the spoken keyword **"help"** fully on-device using TensorFlow.js (`4.20.0`) and `@tensorflow-models/speech-commands` (`0.5.4`), both self-hosted under `frontend/js/vendor/`.

* **Pre-trained model & one-time export**: Instead of downloading the base model and re-training on every page load, the app loads a pre-trained, self-contained model from `frontend/assets/model/` (`model.json`, `model.weights.bin`, and `metadata.json`). To regenerate these files from `frontend/assets/model/help-examples.bin`, run the backend, open `/dev/train-export.html`, train, and export (see `frontend/dev/README.md`). If the exported model files are missing, `frontend/js/tfjs-voice.js` falls back to runtime training from `help-examples.bin` with a console warning.
* **Offline caching**: `frontend/service-worker.js` precaches the app shell, self-hosted TF.js libraries, voice model files, and `siren.mp3` (cache-first for static assets, network-only for `/api/*`), so the voice trigger and siren work offline after the first visit.
* **Browser microphone limitation**: Browsers require a user gesture to start audio capture / `AudioContext` and do not allow silent background listening when the app is closed or unpermitted. On first visit, tap the **Audio Alert** button once it shows **Ready** (or tap during **Preparing…** to auto-arm as soon as loading finishes). If microphone permission was already granted during onboarding, the app attempts to auto-arm on later visits and falls back to **Ready** (one tap to arm) if the browser blocks `AudioContext` without a gesture.

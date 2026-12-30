# 🛡️ RakshaSakhi (रक्षासखी)

**An installable, AI-assisted women's-safety app: one-tap or voice-activated SOS, a loud siren, live-location alerts to your trusted contacts on Telegram, and a caring multilingual companion chatbot.**

<p align="center">
  <img src="docs/screenshots/01-welcome.jpg" alt="Welcome screen" width="200">
  &nbsp;
  <img src="docs/screenshots/03-dashboard.jpg" alt="Dashboard with SOS button" width="200">
  &nbsp;
  <img src="docs/screenshots/08-telegram-alert.jpg" alt="Telegram SOS alert received by a contact" width="200">
</p>

<!-- TODO: add a demo GIF/video above once recorded, e.g. ![demo](docs/demo.gif) -->

[Live demo](#) · [Demo video](#) · [Report a bug](../../issues)
<!-- TODO: replace the # links above once the app is deployed and the video is uploaded -->

> **Disclaimer:** RakshaSakhi is an academic project built as a minor project at GGSIPU. It supports, but never replaces, emergency services. In an emergency in India, call **112**.

---

## Table of Contents

- [Why RakshaSakhi](#why-rakshasakhi)
- [Features](#-features)
- [Screenshots](#-screenshots)
- [How It Works](#-how-it-works)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [Telegram Setup](#-telegram-setup)
- [API Reference](#-api-reference)
- [Voice Trigger](#-voice-trigger-help-keyword-detection)
- [Testing](#-testing)
- [Limitations & Future Work](#-limitations--future-work)
- [Team & Contributions](#-team--contributions)
- [License](#-license)

---

## Why RakshaSakhi

In a moment of danger, fumbling through apps costs seconds. RakshaSakhi is built so that help is one gesture or one word away: press and hold the SOS button, or just say **"help"**. The siren goes off, your contacts get your location on Telegram, and an emergency guide starts talking you through what to do next. When things are calm, the same app is a friendly daily companion you can talk to in English, Hindi or Hinglish.

---

## ✨ Features

- **Instant SOS**: press-and-hold the SOS button (1.5 s) to trigger the emergency pipeline.
- **Voice trigger ("help")**: hands-free keyword detection that runs **fully on-device** with TensorFlow.js. No audio leaves the phone. A 5-second countdown screen lets you cancel an accidental voice trigger.
- **Fallback SMS (112) button**: opens the phone's SMS app with a prefilled emergency message to 112, as a manual backup when Telegram isn't enough.
- **Loud siren**: starts immediately for deterrence, and can be stopped from the status screen.
- **Telegram emergency alerts**: sends your name and a Google Maps link to your live GPS location to all saved contacts at once.
- **Two-mode AI companion (Gemini + LangChain)**
  - *Daily mode*: a warm, WhatsApp-style friend for everyday talk and venting, in **English, Hindi (Devanagari) or Hinglish**.
  - *Emergency mode*: a short, calm, practical guide that gives one immediate action at a time and uses your named location (e.g. "Vikaspuri H block") when GPS isn't available.
  - Falls back to a safe message that tells the user to call **112** if the AI service is unreachable.
- **Guided onboarding**: a step-by-step wizard for name, date of birth, blood group, local area and emergency contact, with input validation.
- **Emergency contacts**: add, edit and delete contacts with phone and Telegram Chat ID validation.
- **Installable PWA**: add it to your phone's home screen; the app shell, voice model and siren are cached for offline use.

---

## 📸 Screenshots

<table>
  <tr>
    <td align="center"><img src="docs/screenshots/01-welcome.jpg" width="190"><br><sub><b>Welcome</b></sub></td>
    <td align="center"><img src="docs/screenshots/02-add-contact.jpg" width="190"><br><sub><b>Onboarding: add emergency contact</b></sub></td>
    <td align="center"><img src="docs/screenshots/03-dashboard.jpg" width="190"><br><sub><b>Dashboard with SOS button</b></sub></td>
    <td align="center"><img src="docs/screenshots/04-dashboard-voice-armed.jpg" width="190"><br><sub><b>Voice trigger armed (Audio Alert)</b></sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/05-contacts.jpg" width="190"><br><sub><b>Emergency contacts</b></sub></td>
    <td align="center"><img src="docs/screenshots/06-sos-status.jpg" width="190"><br><sub><b>SOS status</b></sub></td>
    <td align="center"><img src="docs/screenshots/07-sos-chat.jpg" width="190"><br><sub><b>Emergency chatbot</b></sub></td>
    <td align="center"><img src="docs/screenshots/08-telegram-alert.jpg" width="190"><br><sub><b>Alert received on Telegram</b></sub></td>
  </tr>
</table>

> Contact details and GPS coordinates in these screenshots are test data (coordinates blurred).

---

## 🧭 How It Works

<p align="center">
  <img src="docs/diagrams/architecture.jpg" alt="RakshaSakhi system architecture" width="760">
</p>

1. **Trigger**: the SOS button or the on-device voice model fires.
2. **Respond locally**: the siren starts and the app requests a GPS fix.
3. **Alert**: the backend broadcasts a Telegram message with the user's name and a Maps link to every saved contact concurrently.
4. **Guide**: the emergency chatbot opens and gives short, step-by-step safety instructions.

The user's profile is stored in the browser on the device; emergency contacts are stored in the backend's SQLite database.

<details>
<summary><b>More diagrams: SOS flow, data model, use cases</b></summary>

**SOS flow**

<img src="docs/diagrams/sos-flow.jpg" alt="SOS trigger flowchart" width="560">

**Data model**

<img src="docs/diagrams/data-model.png" alt="Data model" width="760">

**Use cases**

<img src="docs/diagrams/use-cases.png" alt="Use case diagram" width="640">

</details>

---

## 🛠️ Tech Stack

| Layer | Technologies |
|---|---|
| Backend | Python, FastAPI, Uvicorn, Pydantic, SQLAlchemy, SQLite, httpx |
| AI | LangChain, `langchain-google-genai`, Google Gemini |
| Frontend | HTML5, CSS3, vanilla JavaScript, Service Worker, Web App Manifest |
| On-device ML | TensorFlow.js `4.20.0`, `@tensorflow-models/speech-commands` `0.5.4` |
| Alerts & location | Telegram Bot API, HTML5 Geolocation API |
| Testing | Pytest, httpx |

---

## 📁 Project Structure

```
RakshaSakhi/
├── backend/
│   ├── main.py              # FastAPI app, routers, static frontend mount
│   ├── database.py          # SQLAlchemy engine + Contact model
│   ├── config/settings.py   # Environment-based settings
│   ├── models/schemas.py    # Pydantic request/response schemas
│   ├── routers/             # alerts, chatbot, contacts, trigger
│   └── services/
│       └── langchain_ai.py  # Gemini chat logic, prompts, session memory
├── frontend/
│   ├── index.html           # Single-page app shell
│   ├── manifest.json        # PWA manifest
│   ├── service-worker.js    # Offline caching
│   ├── css/style.css
│   ├── js/
│   │   ├── app.js           # UI, onboarding, contacts, SOS flow, chat
│   │   ├── tfjs-voice.js    # On-device "help" detection
│   │   └── vendor/          # Self-hosted TF.js + speech-commands
│   ├── assets/              # Siren audio, icons, exported voice model
│   └── dev/                 # Voice model train/export tool (dev only)
├── docs/
│   ├── screenshots/         # App screenshots used in this README
│   └── diagrams/            # Architecture, SOS flow, data model, use cases
├── tests/
├── requirements.txt
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

- Python 3.10 or newer (developed on 3.12)
- A [Google Gemini API key](https://aistudio.google.com/app/apikey)
- A Telegram bot token (see [Telegram Setup](#-telegram-setup))

### 1. Clone the repository

```bash
git clone https://github.com/RiyaKhushiRadha/RakshaSakhi.git
cd RakshaSakhi
```

### 2. Create a virtual environment and install dependencies

```bash
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

### 3. Configure environment variables

Create a `.env` file in the **project root**:

```env
GEMINI_API_KEY=your_gemini_api_key
TELEGRAM_BOT_TOKEN=your_telegram_bot_token

# Optional: a fallback chat that always receives alerts
TELEGRAM_CHAT_ID=
```

### 4. Run the app

From the project root:

```bash
uvicorn backend.main:app --reload
```

Open **http://127.0.0.1:8000**. The backend serves the frontend, so there is nothing else to start. Interactive API docs are at `/docs`.

> **Note:** Microphone and geolocation require a secure context. They work on `localhost`, but to try the app on a phone you need HTTPS (deploy it, or use a tunnel such as ngrok or Cloudflare Tunnel).

---

## 📨 Telegram Setup

Alerts are delivered by a Telegram bot, so each contact must be reachable by it.

1. Open Telegram, chat with **@BotFather**, send `/newbot`, and copy the bot token into `.env`.
2. **Each emergency contact must open your bot and press Start.** Telegram bots cannot message people who haven't started them.
3. Each contact needs their numeric **Chat ID** (for example by messaging **@userinfobot**). Enter it when adding them in the app. It must be 9 to 14 digits.
4. Check that alerts are configured: `GET /api/alert/status`.

---

## 🔌 API Reference

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Health check |
| `POST` | `/api/trigger` | Register an SOS trigger (`button` or `voice`) |
| `POST` | `/api/alert/telegram` | Broadcast the SOS alert with location to all contacts |
| `GET` | `/api/alert/status` | Check whether Telegram alerts are configured |
| `GET` | `/api/contacts` | List emergency contacts |
| `POST` | `/api/contacts` | Add a contact |
| `PUT` | `/api/contacts/{id}` | Update a contact |
| `DELETE` | `/api/contacts/{id}` | Delete a contact |
| `GET` | `/api/chat/welcome` | Proactive greeting for `daily` or `emergency` mode |
| `POST` | `/api/chat` | Send a message to the companion |

Example:

```bash
curl -X POST http://127.0.0.1:8000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "aaj ka din bahut bekar tha", "mode": "daily", "language": "hinglish"}'
```

---

## 🎙️ Voice Trigger ("help" keyword detection)

RakshaSakhi detects the spoken keyword **"help"** entirely on-device with TensorFlow.js (`4.20.0`) and `@tensorflow-models/speech-commands` (`0.5.4`), both self-hosted under `frontend/js/vendor/`.

- **Pre-trained, self-contained model**: the app loads a transfer-learned model from `frontend/assets/model/` (`model.json`, `model.weights.bin`, `metadata.json`) instead of training on every page load. If these files are missing, `frontend/js/tfjs-voice.js` falls back to training at runtime from `help-examples.bin` and logs a console warning.
- **Retraining the model**: use the developer tool in `frontend/dev/`. See the [voice model train & export guide](frontend/dev/README.md) for collecting samples, the human-in-the-loop evaluation scoreboard, and exporting new versions.
- **Offline caching**: `frontend/service-worker.js` precaches the app shell, TF.js libraries, voice model and `siren.mp3` (cache-first for static assets, network-only for `/api/*`), so the voice trigger and siren keep working offline after the first visit.
- **Browser microphone limitation**: browsers require a user gesture to start audio capture and do not allow silent background listening when the app is closed. On first visit, tap the **Audio Alert** button once it shows **Ready** (or during **Preparing…** to arm as soon as loading finishes). If microphone permission was already granted during onboarding, the app tries to auto-arm on later visits and falls back to **Ready** (one tap) if the browser blocks it.
- **Safety against false triggers**: a 10-second cooldown between triggers, and a 5-second cancel countdown after a voice trigger before the SOS actually fires.

---

## 🧪 Testing

```bash
pip install pytest
pytest tests/
```

The suite covers contact CRUD and validation, Telegram broadcast (including partial failures and HTML escaping), location formatting and the frontend markup. `tests/benchmark_eval.py` runs a scripted conversation against the chatbot in both modes and reports reply latency and length (requires `GEMINI_API_KEY`).

<!-- TODO: only keep this section after the tests pass on a clean clone -->

---

## ⚠️ Limitations & Future Work

This is a prototype built within one semester. Known limitations are listed openly:

- **Single-user design**: there are no accounts or authentication, and the contacts list is shared by the whole backend instance. Multi-user support with login is the top priority.
- **Alerts need internet**: the voice trigger and siren work offline, but the Telegram alert needs a connection to the backend. Automatic SMS to contacts is planned; for now the **Fallback SMS (112)** button only opens the phone's SMS app with a prefilled message.
- **One-shot location**: the alert contains a single GPS fix, not continuous live tracking.
- **Open alert endpoint**: `/api/alert/telegram` has no auth or rate limiting yet.
- **In-memory chat sessions**: conversation history is lost when the server restarts.
- **Voice model scope**: the keyword model is trained on a limited set of samples; accuracy across accents and noisy places has not been formally benchmarked.
- **Not a crisis service**: the companion gives supportive, general guidance and is not a substitute for professional help.

**Planned improvements**

- User accounts and per-user contact lists
- Automatic SMS alert fallback for no-internet situations
- Continuous location sharing during an active SOS
- Escape-route guidance to the nearest safe place
- Crisis-escalation handling and helpline links in the chatbot
- Formal evaluation of the voice trigger (precision/recall, false-trigger rate)

---

## 👥 Team & Contributions

Built by a team of two as a 7th-semester minor project, B.Tech (AI & ML), GGSIPU.

| Member | Contributions |
|---|---|
| **Riya** ([@RiyaKhushiRadha](https://github.com/RiyaKhushiRadha)) | FastAPI backend, Gemini/LangChain chatbot (daily and emergency modes), Telegram alert pipeline and geolocation, contacts API and database, onboarding and profile flow, SOS UI |
| **Riya** ([@riyabhatia516-boop]) | On-device voice trigger, siren, research paper |

<!-- TODO: confirm and adjust the contribution split above -->

---

## 📄 License

Released under the [MIT License](LICENSE).
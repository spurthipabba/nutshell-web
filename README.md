# Nutshell

**Any page, YouTube video, or pasted text — summarized in a nutshell.**

🌐 **Live Demo:** [nutshell-web.vercel.app](https://nutshell-web.vercel.app/)

---

## About the Project

**Nutshell** is a full-stack AI summarization and study-notes web application that condenses long web articles, public YouTube videos, and pasted text into either a quick TL;DR summary or structured, exam-ready study notes.

- **What problem does it solve?** Long articles, dense technical tutorials, and lengthy educational videos take significant time to read or watch when you need the core ideas quickly or want organized revision material.
- **Why was it built?** To provide a fast, distraction-free workspace that strips away web clutter, extracts the signal, and delivers clean summaries or comprehensive study guides with one-click copy and PDF export.

---

## Features

- **Web Page Summarization**: Fetches any `http` / `https` article URL, removes navigation, ads, and sidebars using Mozilla Readability + JSDOM, and processes up to 30,000 characters of clean article text.
- **YouTube Video Summarization**: Automatically detects YouTube URLs (`watch`, `youtu.be`, `shorts`, `embed`, `live`) and sends public videos directly to the Gemini API for summarization or study-note generation.
- **Pasted Text Mode**: Lets users paste text directly (minimum 200 characters) for paywalled, login-gated, or anti-bot-protected websites (`401`/`403`), complete with copy instructions in the UI.
- **Two Output Modes**:
  - **Summary**: Fast JSON-structured output containing a one-sentence **TL;DR**, a concise **Summary**, and **5 Key Points**.
  - **Study notes**: Detailed **9-section Markdown study guide** covering Introduction, Detailed Explanation, Working / Internal Process, Syntax & Code Examples, Real-Life Examples, Important Differences, Advantages & Disadvantages, Exam-Oriented Points, and Quick Revision (with automatic recovery if any section is missed).
- **Smart Caching & Rate Limiting**:
  - Server-side in-memory cache (1-hour TTL, up to 200 entries) avoids duplicate AI calls for repeated URLs.
  - Client-side per-source cache lets you switch between **Summary** and **Study notes** instantly once generated.
  - Built-in rate limiter (`5` requests/minute per IP on `/api/summarize`).
- **Copy & Download PDF**: One-click Markdown copy and a print-ready `@media print` stylesheet for saving clean black-on-white PDFs.
- **Animated Pastel Glass UI**: Yellow, pink, and blue animated mesh orbs, prism drop splash intro, floating bubbles, SVG waves, pointer glow, and step-by-step loading progress.

---

## Screenshots
<img width="1535" height="700" alt="image" src="https://github.com/user-attachments/assets/1ddcb2b1-ed3c-477b-a60c-7794dfdf3931" />
<img width="1476" height="717" alt="image" src="https://github.com/user-attachments/assets/fe3629b3-32f1-4532-8ed8-d3b030d47a03" />

---

## Tech Stack

- **Frontend**: React 19, Vite 8, Tailwind CSS v4 (`@tailwindcss/vite`), Framer Motion, `react-markdown`, `remark-gfm`, `react-type-animation`
- **Backend**: Node.js (ESM), Express 5, `cors`, `express-rate-limit`, `@mozilla/readability`, `jsdom`
- **AI**: Google Gemini API (`generateContent`)
- **Database / Storage**: None (in-memory `Map` cache with 1-hour expiration on the server)
- **Deployment & Tools**: Vercel (Frontend & Serverless Backend), Oxlint, npm, Git & GitHub

---

## Project Structure

```text
nutshell/
├── .gitignore
├── README.md
├── client/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── public/
│   │   └── favicon.svg
│   └── src/
│       ├── App.jsx          # Main UI, animations, mode switcher, API calls & results
│       ├── index.css        # Tailwind v4 theme tokens, font setup & @media print rules
│       └── main.jsx         # React entry point
└── server/
    ├── .gitignore
    ├── package.json
    ├── vercel.json          # Vercel serverless routing & maxDuration config
    ├── api/
    │   └── index.js         # Vercel serverless Express entrypoint
    ├── server.js            # Express server, CORS, rate limiting, caching & /api/summarize
    ├── parser.js            # Fetch + JSDOM + Mozilla Readability article extractor
    └── ai.js                # Gemini API integration, prompts & 9-section study notes builder
```

---

## Installation and Setup

### Prerequisites
- **Node.js v20.19+** (or v22+)
- A **Google Gemini API key** from [Google AI Studio](https://aistudio.google.com/)

### 1. Clone the repository
```bash
git clone https://github.com/YOUR_USERNAME/nutshell-web.git
cd nutshell-web
```

### 2. Set up and start the Backend (`server/`)
```bash
cd server
npm install
```

Create `server/.env` with your Gemini API key:
```env
GEMINI_API_KEY=your_gemini_api_key_here
PORT=5000
```

Start the backend server:
```bash
npm run dev
```
The API will run at `http://localhost:5000` (health check: `GET /api/health`).

### 3. Set up and start the Frontend (`client/`)
Open a second terminal:
```bash
cd client
npm install
npm run dev
```
Open `http://localhost:5173/` in your browser.

### Environment Variables

| Location | Variable | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `server/.env` | `GEMINI_API_KEY` | Yes | — | Google Gemini API key |
| `server/.env` | `PORT` | No | `5000` | Express server port |
| `server/.env` | `ALLOWED_ORIGIN` | No | `*` (`true`) | Allowed CORS origin(s) for production |
| `server/.env` | `GEMINI_MODEL` | No | `gemini-3.5-flash-lite` | Primary Gemini model |
| `server/.env` | `GEMINI_FALLBACK_MODEL` | No | `gemini-3.5-flash` | Fallback model if primary is busy/unavailable |
| `client/.env` | `VITE_API_URL` | No | `http://localhost:5000` | Deployed backend base URL |

---

## How It Works

1. **User Input**: The user selects **Summary** or **Study notes**, then enters a web URL, a YouTube link, or pasted text in `App.jsx`.
2. **Request & Protection**: The frontend sends `POST /api/summarize` to `server.js`, which applies rate limiting (`5 req/min/IP`) and checks the 1-hour in-memory cache.
3. **Content Extraction**:
   - **YouTube links** are normalized by `youtubeUrl()` and sent as video input to Gemini.
   - **Web links** are fetched by `readPage()` in `parser.js` and cleaned with `JSDOM` + `@mozilla/readability`.
   - **Pasted text** is normalized directly on the server.
4. **AI Generation (`ai.js`)**:
   - **Summary mode** requests strict JSON (`title`, `tldr`, `summary`, `keyPoints`).
   - **Study notes mode** requests structured 9-section Markdown and verifies all 9 sections are present.
5. **Display & Export**: The frontend renders the response with animated transitions, Markdown tables/code highlighting, one-click **Copy**, and **Download PDF** via browser print formatting.

---

## Future Improvements

- Persistent database storage for saved summaries and study-note history
- User accounts or bring-your-own-key support for public deployments
- Browser extension to summarize the active tab in one click
- Multi-language summary and study-note translation
- Flashcard and quiz generation from study notes

---
## Author

**Spurthi Pabba**

- **GitHub:** [@spurthipabba](https://github.com/spurthipabba)
- **Repository:** [Nutshell](https://github.com/spurthipabba/nutshell-web)
- **Live App:** [nutshell-web.vercel.app](https://nutshell-web.vercel.app/)

---

*Built with curiosity and AI.*

# Smriti — Digital Diary & Personal Activity Summarisation Assistant

**Smriti** is a Generative AI personal journaling and activity-summarisation web application built for a university Generative AI CIA project. It pairs a calm **"Warm Dusk Editorial"** aesthetic with a **Three-Zone Split Editorial + Bento Dashboard** layout and a **Dual-Mode AI Engine** that works seamlessly both offline (classroom demo mode) and online (Google Gemini Live Mode).

---

## ✨ Key Features

1. **Three-Zone Editorial Workspace**
   - **Left Navigation Rail**: Collapsible on mobile, with live AI engine status (`Smart Demo` vs `Gemini Live`).
   - **Center Writing Desk**: Distraction-free journal editor with quick-entry focus chips (`Coding`, `Study`, `Fitness`, `Social`, `Idea`, `Reflection`), live word count, real-time mood indicator, and **Voice / Quick Dump** (Web Speech API with a graceful text-cleanup fallback modal).
   - **Right AI Companion Drawer**: Frosted-glass live sidebar that surfaces real-time writing signals and generates a structured daily summary on demand.

2. **Instant Diary Summarisation**
   - Converts raw paragraphs or messy bullet points into:
     - **2-Line TL;DR Headline**
     - **Structured Highlights** (Wins, Learnings, Interactive Pending Tasks)
     - **Detected Mood + Energy Score (1–10)**
     - **Auto-generated Category Tags**

3. **Bento Analytics Dashboard**
   - **Executive Summary Card** (Avg Energy, Entries, Words Logged)
   - **Time-Distribution Donut Chart** (Recharts)
   - **14-Day Mood & Energy Trend Line Chart** (Recharts)
   - **Top Habits & Streaks**
   - **"Ask My Diary" RAG-Style Q&A** grounded in your saved entries

4. **Weekly Digest Generator**
   - Compiles the last 7 entries into a magazine-style Weekly Review, exportable as **Markdown (`.md`)** or **Printable PDF** (`window.print()`).

---

## 🧠 Dual-Mode AI Architecture

Smriti is designed so a live presentation **never fails due to Wi-Fi or API quota limits**:

| Mode | How It Works | When to Use |
| :--- | :--- | :--- |
| **Smart Demo Mode (Default)** | Deterministic NLP heuristics, sentiment/energy scoring, task/learning extraction, and keyword+intent RAG retrieval running 100% in-browser. | Classroom demos, offline testing, instant evaluation. |
| **Gemini Live Mode** | Sends structured prompts directly from the browser to the Google Gemini REST API (`gemini-2.5-flash` / `gemini-2.5-pro`) with JSON schema enforcement. | Live Gen AI inference using your own API key. |

### Switching to Live Gemini API Mode
1. Open **Settings** in the left navigation rail.
2. Select **Gemini Live Mode**.
3. Paste your Google Gemini API key (stored **only** in your browser's `localStorage`, never hardcoded or sent to any intermediate server).
4. Return to **Today's Entry**, **Mood & Analytics**, or **AI Summaries**—all AI features will now call Gemini live.

---

## 🛠️ Tech Stack

- **Frontend**: React 19 + Vite
- **Styling**: Tailwind CSS v4 (`@tailwindcss/vite`) with `Instrument Serif`, `Inter`, and `JetBrains Mono`
- **Motion & Icons**: Framer Motion + Lucide React
- **Data Visualization**: Recharts
- **Persistence**: Browser `localStorage` with 6 pre-loaded synthetic sample entries

---

## 🚀 Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

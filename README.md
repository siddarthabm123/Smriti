# Smriti — Digital Diary & Personal Activity Summarisation Assistant

**Smriti** is a 100% local-first Generative AI personal journaling and activity-summarisation web application built for a university Generative AI CIA project. It pairs a **"Warm Dusk Editorial"** aesthetic (`#0F1115` obsidian slate, `#171A21` cards, `#F5B742` amber accent, `#4ECDC4` sage teal, `Instrument Serif` + `Inter` + `JetBrains Mono`) with a **Three-Zone Split Editorial + Bento Dashboard** layout.

---

## 🏗️ Architecture Summary

### 1. Local-First Storage Design
- **Zero Backend / Zero Cloud Lock-In**: All diary entries, AI summaries, weekly digests, and user preferences are persisted directly in the browser's `localStorage` (`smriti_entries_v1`, `smriti_settings_v1`, `smriti_weekly_digest_v1`).
- **Pre-Loaded Seed Data**: Ships with 6 realistic journal entries across the past week so the dashboard, timeline, and RAG search are immediately alive on first visit.
- **Full Data Ownership**: Users can export or restore their entire archive as `.json` from **Settings**, or export their Weekly Digest as `.md` or printable PDF (`window.print()`).

### 2. Dual-Mode AI Engine (Demo vs. Gemini API)
Smriti is engineered so live classroom evaluations never fail due to Wi-Fi or API quota limits:

| Mode | How It Works | When to Use |
| :--- | :--- | :--- |
| **Smart Demo Mode (Default)** | Deterministic NLP heuristics, sentiment/energy scoring (1–10), task/learning extraction, voice filler cleanup, and keyword+intent RAG retrieval running 100% in-browser. | Classroom demos, offline testing, instant evaluation. |
| **Gemini Live Mode** | Sends structured prompts directly from the browser to the Google Gemini REST API (`gemini-2.5-flash` / `gemini-2.5-pro`) with JSON schema enforcement. | Live Gen AI inference using a user-supplied API key stored locally. |

### 3. Keyboard Shortcuts
| Shortcut | Action |
| :--- | :--- |
| `Ctrl / Cmd + Enter` | Trigger AI Daily Summarisation on Today's Entry |
| `Ctrl / Cmd + K` | Jump directly to **Search & Memory** |

---

## ✨ Key Features

- **Raw vs. Distilled Comparison View**: Toggle between **AI Distilled** (2-line TL;DR, Mood & Energy 1–10, Wins, Learnings, Pending Tasks, Category Tags) and **Raw Entry** inside the AI Companion drawer.
- **Grounded Citations in "Ask My Diary"**: Natural-language RAG Q&A returns clickable date citation chips (e.g., `[Thu, Dec 17]`) that jump directly to the referenced diary entry.
- **One-Click "Try Sample Raw Dump"**: Instantly populates a messy daily brain-dump in Today's Entry so evaluators can test AI summarisation in one click.
- **Voice Quick Dump**: Web Speech API dictation with a graceful text-cleanup fallback modal.
- **Bento Analytics & Weekly Digest**: Time-Distribution Donut Chart, 14-Day Mood & Energy Trend Line Chart, Habits & Streaks, and a printable/exportable Weekly Digest.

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

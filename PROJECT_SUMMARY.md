# SkillForge AI — Implementation Summary & Feature Reference

This document summarizes everything implemented in **SkillForge AI**, all architectural & feature additions completed, and every plugin, SDK, and library powering the platform.

---

## 1. Platform Overview

**SkillForge AI** is a full-stack, closed-loop adaptive technical interview and e-learning platform built with **React 18 + Vite + TypeScript + Tailwind CSS** on the frontend (`client/`) and **Node.js + Express + Drizzle ORM + MySQL** on the backend (`server/`).

It connects two adaptive learning tracks in a continuous feedback loop:
- **Track A — Adaptive E-Learning Engine (`/e-learning`):** 8-video sequential locked curriculum, per-video verification tests, persistent progress tracking, and a 20-question Master Quiz before entering the Interview Room.
- **Track B — Bimodal Mock Interview Room (`/interview`):** 10–15 question voice/text/coding interviews (with optional resume deep-dive and job description), Deepgram speech-to-text transcription, multi-language code editor, and end-of-session Tri-Factor evaluation.

---

## 2. Summary of Work Completed

### Phase 1: Foundation, Auth & Database Schema
- Fixed TypeScript compilation across `server/` by implementing missing DTOs, schema definitions, database re-exports, and integration clients.
- Defined and pushed Drizzle MySQL schemas in `server/src/db/schema/`:
  - `users` ([users.schema.ts](file:///c:/Users/jaya%20vardhan/OneDrive/Desktop/interview/server/src/db/schema/users.schema.ts))
  - `cached_videos` ([videos.schema.ts](file:///c:/Users/jaya%20vardhan/OneDrive/Desktop/interview/server/src/db/schema/videos.schema.ts))
  - `interviews` ([interviews.schema.ts](file:///c:/Users/jaya%20vardhan/OneDrive/Desktop/interview/server/src/db/schema/interviews.schema.ts))
  - `weaknesses`, `quiz_submissions`, `interview_records`, `elearning_progress` ([weaknesses.schema.ts](file:///c:/Users/jaya%20vardhan/OneDrive/Desktop/interview/server/src/db/schema/weaknesses.schema.ts))
- Fixed Firebase Email/Password authentication in [AuthContext.tsx](file:///c:/Users/jaya%20vardhan/OneDrive/Desktop/interview/client/src/context/AuthContext.tsx), [AppRoutes.tsx](file:///c:/Users/jaya%20vardhan/OneDrive/Desktop/interview/client/src/routes/AppRoutes.tsx), and [LandingView.tsx](file:///c:/Users/jaya%20vardhan/OneDrive/Desktop/interview/client/src/pages/Landing/LandingView.tsx):
  - Separated `initializing` from `loading` so `AppRoutes` no longer unmounts `<LandingView />` during form submission.
  - Added explicit **Sign In / Sign Up** tabs and friendly Firebase error translations.

### Phase 2: Sequential 8-Video E-Learning & 20-Question Master Quiz
- **Content Caching ([content.service.ts](file:///c:/Users/jaya%20vardhan/OneDrive/Desktop/interview/server/src/services/content/content.service.ts)):** Implemented `GET /api/content/videos?q=...&count=8` with MySQL L1 caching in `cached_videos` and YouTube Data API v3 fallback.
- **8-Module Curriculum & Quizzes ([elearning.service.ts](file:///c:/Users/jaya%20vardhan/OneDrive/Desktop/interview/server/src/services/elearning/elearning.service.ts)):**
  - `POST /api/elearning/syllabus` generates an 8-part progressive syllabus using Gemini structured JSON schemas.
  - `GET /api/elearning/quiz` generates 4-question per-video checks and the 20-question Master Quiz (`count=20`).
  - `POST /api/elearning/quiz/submit` grades quizzes, logs weaknesses when `< 80%`, and resolves active weaknesses when `>= 80%`.
- **Sequential Locking & Persistence ([ELearningView.tsx](file:///c:/Users/jaya%20vardhan/OneDrive/Desktop/interview/client/src/pages/ELearning/ELearningView.tsx)):**
  - Videos 2–8 start locked (`Lock` icon); passing each video's test ($\ge 80\%$) unlocks the next video.
  - Progress (`unlockedUpToIndex`, `completedModules`, `masterQuizScore`) persists in MySQL via `GET / PUT /api/elearning/progress`.
  - Completing all 8 videos unlocks the **20-Question Master Quiz**, after which a **"Ready for Interview"** button navigates directly to `/interview`.

### Phase 3: 10–15 Question Mock Interviews, Resume Deep-Dive & Multi-Language Code Editor
- **Session Creation ([interview.service.ts](file:///c:/Users/jaya%20vardhan/OneDrive/Desktop/interview/server/src/services/interview/interview.service.ts)):**
  - Supports **10, 12, or 15 questions** per session.
  - Guarantees **at least 2 hands-on coding challenges** (`questionType: 'coding'`) in every interview.
  - Accepts an optional **Focus / Job Description** (`description` column in `interviews`) and optional **Resume** (`.pdf`, `.txt`, `.md` file upload or pasted text) to generate **4–5 resume-grounded questions** (`Resume Deep Dive`).
- **Gemini Model Fix ([gemini.client.ts](file:///c:/Users/jaya%20vardhan/OneDrive/Desktop/interview/server/src/integrations/gemini.client.ts)):** Migrated from retired `gemini-1.5-flash` to `gemini-2.5-flash` (with `gemini-flash-latest` fallback).
- **Accurate Full-Session Evaluation (`POST /api/interview/complete`):**
  - Evaluates all answered transcripts at the end of the session using `SESSION_EVALUATION_SCHEMA`.
  - Scores unanswered or empty responses (`< 3` meaningful words) accurately as `0`.
  - Computes exact averages across all questions using the **Tri-Factor Formula**:
    $$\text{Composite Score} = \text{round}(0.50 \times \text{Technical} + 0.30 \times \text{Completeness} + 0.20 \times \text{Communication})$$
  - Saves per-question results to `interview_records` and logs active weaknesses when overall score $< 80\%$.
- **Interview Room UI ([InterviewRoom.tsx](file:///c:/Users/jaya%20vardhan/OneDrive/Desktop/interview/client/src/pages/Interview/InterviewRoom.tsx) & [CodeEditor.tsx](file:///c:/Users/jaya%20vardhan/OneDrive/Desktop/interview/client/src/components/CodeEditor.tsx)):**
  - Supports **3 answer modes**: **Voice Answer** (MediaRecorder + Deepgram STT), **Type Answer**, and **Code Editor**.
  - **CodeEditor** supports **16 languages**: JavaScript, TypeScript, Python 3, Java, C++, C, C#, Go, Rust, Kotlin, Swift, Ruby, PHP, SQL, Scala, and Dart — with line numbers, `Tab` indentation, starter templates, copy/reset, and an in-browser JavaScript sandbox runner.

### Phase 4: Closed-Loop Dashboard, Settings, History & Documentation
- **Dashboard Telemetry & Remediation ([Dashboard.tsx](file:///c:/Users/jaya%20vardhan/OneDrive/Desktop/interview/client/src/pages/Dashboard/Dashboard.tsx)):**
  - Displays live overall score, resolved/active knowledge gaps, and an **Interview Performance Trend** bar chart.
  - **Focus Areas & Active Remediation** cards include **Launch Remediation** (one-click jump to `/e-learning?topic=...&weaknessId=...`) and **Delete** (`DELETE /api/users/weaknesses/:id`).
- **Workspace Settings (`/settings` — [SettingsView.tsx](file:///c:/Users/jaya%20vardhan/OneDrive/Desktop/interview/client/src/pages/Settings/SettingsView.tsx)):**
  - Persists Display Name (synced to both MySQL and Firebase Auth UI), Default Target Role, Seniority Level, Question Count (`10/12/15`), Saved Resume Summary, TTS Auto-Read & Speech Speed (`0.85x–1.25x`), and **Reset Practice History**.
- **Past Interview History (`/history` — [HistoryView.tsx](file:///c:/Users/jaya%20vardhan/OneDrive/Desktop/interview/client/src/pages/History/HistoryView.tsx)):**
  - Lists past sessions with average scores, full Q&A transcripts, Tri-Factor breakdowns, and **Download Report** (`.md` export, also available in [FeedbackModal.tsx](file:///c:/Users/jaya%20vardhan/OneDrive/Desktop/interview/client/src/components/FeedbackModal.tsx) and [InterviewRoom.tsx](file:///c:/Users/jaya%20vardhan/OneDrive/Desktop/interview/client/src/pages/Interview/InterviewRoom.tsx)).
- **Documentation Added:**
  - [SETUP.md](file:///c:/Users/jaya%20vardhan/OneDrive/Desktop/interview/SETUP.md) — Step-by-step local installation & environment setup guide.
  - [academic_defense_diagrams.md](file:///c:/Users/jaya%20vardhan/OneDrive/Desktop/interview/academic_defense_diagrams.md) — Mermaid architecture, sequence, and ER diagrams + `MAG-BERT-ARL` vs `SkillForge AI` comparison table.

---

## 3. Features Powered by Installed Plugins, SDKs & Web APIs

### Backend Plugins & Packages (`server/package.json`)
| Package / Plugin | Role in SkillForge AI | Features Powered |
| :--- | :--- | :--- |
| **`@google/generative-ai`** | Google Gemini AI SDK (`gemini-2.5-flash`) | Schema-constrained JSON generation (`responseSchema`) for 8-module syllabi, 4-Q & 20-Q quizzes, 10–15 interview questions, PDF/text resume deep-dive questions, and Tri-Factor evaluation. |
| **`@deepgram/sdk`** | Deepgram Nova-2 Speech-to-Text | Transcribes candidate `.webm`/audio buffers uploaded from the browser microphone into clean text transcripts. |
| **`googleapis`** | Google YouTube Data API v3 client | Searches medium-length (`4–20 min`) English engineering tutorial videos on cache miss. |
| **`firebase-admin`** | Firebase Admin SDK | Verifies Firebase JWT Bearer tokens in `verifyToken` middleware (`auth.middleware.ts`) to protect all `/api/*` routes. |
| **`drizzle-orm` & `drizzle-kit`** | Type-safe SQL ORM & schema CLI | Defines MySQL tables (`users`, `interviews`, `interview_records`, `weaknesses`, `cached_videos`, `quiz_submissions`, `elearning_progress`) and pushes migrations via `drizzle-kit push`. |
| **`mysql2`** | MySQL connection pool driver | Executes pooled relational queries and L1 video/progress caching against MySQL 8.0. |
| **`express` & `cors`** | SOA REST API framework | Routes `/api/users`, `/api/content`, `/api/elearning`, `/api/evaluation`, and `/api/interview` with CORS and global error handling. |
| **`multer`** | Multipart file upload middleware | Parses in-memory audio blobs (`answer-audio`) and `.pdf`/`.txt`/`.md` resume uploads (`interview/start`) up to 25 MB. |
| **`dotenv`** | Environment loader | Loads API keys, MySQL `DATABASE_URL`, and Firebase credentials from `server/.env`. |
| **`zod`**, **`tsx`**, **`typescript`** | Validation, watch runner & compiler | TypeScript strict compilation (`tsc`) and live dev reloading (`tsx watch`). |

### Frontend Plugins, Packages & Browser APIs (`client/package.json`)
| Package / Web API | Role in SkillForge AI | Features Powered |
| :--- | :--- | :--- |
| **`firebase`** | Firebase Web Client SDK | Google OAuth popup sign-in, Email/Password sign-up & sign-in, profile display name updates (`updateProfile`), and automatic JWT Bearer token attachment in `ApiClient`. |
| **`react` & `react-dom`** | UI component library (React 18) | Reactive state machines for E-Learning (`WATCHING` → `TESTING` → `FEEDBACK` → `MASTER_QUIZ` → `MASTER_RESULT`), Interview Room, Settings, and History. |
| **`react-router-dom`** | Client-side routing (v6) | Protected route guards (`<ProtectedRoute>`) for `/dashboard`, `/e-learning`, `/interview`, `/history`, and `/settings`. |
| **`lucide-react`** | Iconography | Crisp UI icons for locks, trophies, microphones, code editors, trash/delete buttons, settings, and diagnostic gauges. |
| **`tailwindcss`**, **`postcss`**, **`autoprefixer`** | Utility CSS styling | Clean Light SaaS theme (`bg-slate-50`, `bg-white`, `indigo-600`, `emerald-600`), responsive grids, and modal/card styling. |
| **`vite` & `typescript`** | Bundler & typechecker | Fast HMR dev server on port `3000` with `/api` proxy to port `5000`, and optimized production builds. |
| **Browser `MediaRecorder` API** | Native audio capture (`useAudioRecorder`) | Captures microphone audio blobs with live recording timer and playback preview without third-party audio plugins. |
| **Browser `window.speechSynthesis`** | Native Web Speech TTS (`useSpeech`) | Speaks interview prompts aloud with configurable auto-read and playback speed (`0.85x–1.25x`). |
| **Browser `Blob` & `URL.createObjectURL`** | Client-side file export | Generates downloadable `.md` diagnostic interview reports directly in the browser. |

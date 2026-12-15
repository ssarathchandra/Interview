# SkillForge AI — Adaptive E-Learning & Mock Interview Platform

[![React](https://img.shields.io/badge/React-18.3.1-blue?logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-blue?logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-38bdf8?logo=tailwindcss)](https://tailwindcss.com/)
[![Node.js](https://img.shields.io/badge/Node.js-SOA_Backend-green?logo=node.js)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-4.21-000000?logo=express)](https://expressjs.com/)
[![Drizzle ORM](https://img.shields.io/badge/Drizzle_ORM-0.33-c084fc)](https://orm.drizzle.team/)
[![MySQL](https://img.shields.io/badge/MySQL-8.0-4479a1?logo=mysql)](https://www.mysql.com/)
[![Firebase](https://img.shields.io/badge/Firebase-Auth-ffca28?logo=firebase)](https://firebase.google.com/)

**SkillForge AI** is an end-to-end, full-stack AI platform designed to help software engineers master technical interviews and bridge domain knowledge gaps through adaptive video learning loops and real-time voice-assisted mock interviews.

---

## 🌟 Key Features

### 🔐 1. Authentication & Progress Persistence
- **Firebase Auth**: Supports Google OAuth (with account selection prompt) and Email/Password authentication.
- **Protected Routing**: `<ProtectedRoute>` guard keeps unauthenticated visitors on the landing view and auto-redirects authenticated candidates to the dashboard.
- **Automatic User Sync**: Upon logging in, the frontend passes Firebase ID tokens (`Authorization: Bearer <token>`) to the Node.js backend (`POST /api/users/sync`), creating and updating candidate progress in MySQL.

### 🎨 2. Modern Stripe/Notion-Inspired Light Theme
- Clean, bright aesthetic (`bg-slate-50`), high-contrast dark typography (`text-slate-900`), subtle glassmorphism cards, and glowing indigo/emerald action accents.

### 📚 3. Track A — Adaptive E-Learning Engine (`/e-learning`)
- **Search & L1 Caching**: Search any engineering topic (e.g. *"React Hooks"*, *"System Design"*). Backend checks MySQL `cached_videos` first to conserve YouTube API quota.
- **8-Video Sequential Curriculum**: Gemini (`gemini-2.5-flash`) generates an 8-part progressive syllabus paired with 8 tutorial videos.
- **Locked Progression & Per-Video Tests**: Videos 2–8 start locked; passing each video's 4-question verification test ($\ge 80\%$) unlocks the next video, with progress persisted in MySQL (`elearning_progress`).
- **20-Question Master Quiz**: Completing all 8 modules unlocks the 20-question Master Quiz, followed by a **"Ready for Interview"** transition directly into `/interview`.

### 🎙️ 4. Track B — AI Mock Interview Room (`/interview`)
- **10–15 Question Sessions**: Configurable 10, 12, or 15-question interviews with optional **Focus / Job Description** and **Resume Upload/Paste** (`.pdf`, `.txt`, `.md`) generating 4–5 resume deep-dive questions.
- **Voice, Text & 16-Language Code Editor**: Guarantees at least 2 hands-on coding challenges per session with a built-in **Code Editor** (16 languages + in-browser JS sandbox), **Type Answer**, and **Voice Answer** (`MediaRecorder` + Deepgram Nova-2 STT + Web Speech TTS).
- **Accurate Full-Session Evaluation**: Grades all answers at session completion using the Tri-Factor rubric ($0.50 \times \text{Technical} + 0.30 \times \text{Completeness} + 0.20 \times \text{Communication}$).

### 📊 5. Dashboard, History, Settings & Remediation Loop
- **Focus Areas & Score Trend**: Dashboard displays live telemetry, an **Interview Performance Trend** chart, and **Active Remediation** cards with **Launch Remediation** and **Delete** actions.
- **Past Interview History (`/history`)**: Review past sessions, full Q&A transcripts, per-question Tri-Factor scores, and export **`.md` Diagnostic Reports**.
- **Workspace Settings (`/settings`)**: Configure Display Name, default role/level/question count, saved resume, TTS auto-read & speed (`0.85x–1.25x`), or reset practice history.

---

## 🏗️ Tech Stack & Architecture

```
interview/
├── client/                              # React 18 + Vite + TypeScript Frontend
│   ├── src/
│   │   ├── config/                      # Firebase Web SDK initialization
│   │   ├── context/                     # Global AuthContext & Backend Sync
│   │   ├── services/                    # ApiClient with automatic Firebase JWT Bearer injection
│   │   ├── hooks/                       # Native useAudioRecorder & useSpeech hooks
│   │   ├── components/                  # FeedbackModal (report export) & CodeEditor (16 languages)
│   │   ├── pages/                       # LandingView, Dashboard, ELearningView, InterviewRoom, HistoryView, SettingsView
│   │   └── routes/                      # Protected AppRoutes setup
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.ts                   # Vite proxy configuration (/api -> http://localhost:5000)
│
└── server/                              # Node.js SOA Express Backend
    ├── src/
    │   ├── config/                      # Database connection pool & Firebase Admin SDK setup
    │   ├── db/                          # Drizzle ORM MySQL schema definitions
    │   │   └── schema/                  # users, videos, interviews, weaknesses, quiz_submissions, elearning_progress
    │   ├── middleware/                  # Firebase JWT token verification middleware
    │   ├── integrations/                # Gemini AI, Deepgram STT, YouTube API clients
    │   ├── services/                    # Domain controllers & routes (User, Elearning, Interview, Content, Evaluation)
    │   ├── app.ts                       # Express application & SOA route mounting
    │   └── server.ts                    # HTTP bootstrap listener (Port 5000)
    ├── drizzle.config.ts                # Drizzle Kit migration configuration
    └── package.json
```

---

## 🚀 Getting Started

### Prerequisites
- **Node.js**: v18.0.0 or higher
- **MySQL**: 8.0+ running locally (Database: `interview`)
- **Firebase Project**: Created in [Firebase Console](https://console.firebase.google.com) with Google & Email Sign-in enabled.

---

### 1. Database Setup
Create a MySQL database named `interview` locally:
```sql
CREATE DATABASE interview;
```

---

### 2. Backend Setup (`server`)

1. Navigate to the `server` directory and install dependencies:
   ```bash
   cd server
   npm install
   ```

2. Create a `.env` file in the `server` directory (reference `.env.example`):
   ```env
   PORT=5000
   NODE_ENV=development

   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=YOUR_MYSQL_PASSWORD
   DB_NAME=interview
   DATABASE_URL=mysql://root:YOUR_MYSQL_PASSWORD@127.0.0.1:3306/interview

   FIREBASE_PROJECT_ID=your-firebase-project-id
   FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxx@your-project.iam.gserviceaccount.com
   FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYOUR_KEY_HERE\n-----END PRIVATE KEY-----\n"

   GEMINI_API_KEY=your_gemini_api_key
   GEMINI_MODEL=gemini-2.5-flash
   DEEPGRAM_API_KEY=your_deepgram_api_key
   YOUTUBE_API_KEY=your_youtube_api_key
   ```

3. Push the database schema to MySQL:
   ```bash
   npm run db:push
   ```

4. Start the backend development server:
   ```bash
   npm run dev
   ```
   > Backend running at `http://localhost:5000` (Health check: `http://localhost:5000/api/health`).

---

### 3. Frontend Setup (`client`)

1. Open a new terminal, navigate to the `client` directory, and install dependencies:
   ```bash
   cd client
   npm install
   ```

2. Create a `.env` file in the `client` directory (reference `.env.example`):
   ```env
   VITE_FIREBASE_API_KEY=YOUR_FIREBASE_WEB_API_KEY
   VITE_FIREBASE_AUTH_DOMAIN=your-firebase-project-id.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=your-firebase-project-id
   VITE_FIREBASE_STORAGE_BUCKET=your-firebase-project-id.appspot.com
   VITE_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
   VITE_FIREBASE_APP_ID=your_web_app_id
   VITE_API_BASE_URL=/api
   ```

3. Start the frontend Vite dev server:
   ```bash
   npm run dev
   ```
   > Frontend running at `http://localhost:3000`.

---

## 🛠️ Key Available Commands

### Backend (`server/`)
- `npm run dev`: Starts Node.js backend in watch mode (`tsx watch src/server.ts`).
- `npm run build`: Compiles TypeScript to `dist/`.
- `npm run db:push`: Pushes Drizzle schemas directly to MySQL.
- `npm run db:studio`: Opens Drizzle Studio browser UI (`https://local.drizzle.studio`).

### Frontend (`client/`)
- `npm run dev`: Starts Vite dev server on `http://localhost:3000`.
- `npm run build`: Compiles TypeScript and builds production bundle in `dist/`.
- `npm run preview`: Previews local production build.

---

## 🔄 End-to-End Platform Flow

```mermaid
flowchart TD
    A["Landing & Firebase Auth (Google / Email)"] --> B["Dashboard (Telemetry, Score Trend & Focus Areas)"]
    B -->|Track A| C["Adaptive E-Learning (/e-learning)"]
    B -->|Track B| D["Mock Interview Room (/interview)"]
    B --> E["History (/history) & Settings (/settings)"]

    C --> C1["8-Video Sequential Locked Curriculum (YouTube + MySQL L1 Cache)"]
    C1 --> C2["Pass 4-Q Video Test (>= 80%) to Unlock Next Video"]
    C2 -->|All 8 Completed| C3["20-Question Master Quiz"]
    C3 -->|Ready for Interview| D

    D --> D1["10-15 Questions (Optional Resume 4-5 Qs + Job Description)"]
    D1 --> D2["Voice (Deepgram STT), Type, or 16-Language Code Editor (2+ Coding Qs)"]
    D2 --> D3["Full-Session Tri-Factor Evaluation (50% Tech + 30% Comp + 20% Comm)"]

    D3 -->|Score >= 80%| F["Mastery Achieved -> Resolve Weakness & Update Trend"]
    D3 -->|Score < 80%| G["Log Active Weakness in MySQL -> Dashboard Focus Areas"]
    G -->|Launch Remediation| C
```

---

## 📚 Additional Documentation
- [SETUP.md](SETUP.md) — Detailed local setup & troubleshooting guide
- [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md) — Complete implementation summary & plugin/SDK reference
- [academic_defense_diagrams.md](academic_defense_diagrams.md) — Mermaid architecture, sequence, ER diagrams & comparison table

---

## 📜 License
This project is licensed under the [MIT License](LICENSE).

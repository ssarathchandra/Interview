# PrepMind AI — Adaptive E-Learning & Mock Interview Platform

[![React](https://img.shields.io/badge/React-18.3.1-blue?logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-blue?logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-38bdf8?logo=tailwindcss)](https://tailwindcss.com/)
[![Node.js](https://img.shields.io/badge/Node.js-SOA_Backend-green?logo=node.js)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-4.21-000000?logo=express)](https://expressjs.com/)
[![Drizzle ORM](https://img.shields.io/badge/Drizzle_ORM-0.33-c084fc)](https://orm.drizzle.team/)
[![MySQL](https://img.shields.io/badge/MySQL-8.0-4479a1?logo=mysql)](https://www.mysql.com/)
[![Firebase](https://img.shields.io/badge/Firebase-Auth-ffca28?logo=firebase)](https://firebase.google.com/)

**PrepMind AI** is an end-to-end, full-stack AI platform designed to help software engineers master technical interviews and bridge domain knowledge gaps through adaptive video learning loops and real-time voice-assisted mock interviews.

---

## 🌟 Key Features

### 🔐 1. Authentication & Progress Persistence
- **Firebase Auth**: Supports Google OAuth (with account selection prompt) and Email/Password authentication.
- **Protected Routing**: `<ProtectedRoute>` guard keeps unauthenticated visitors on the landing view and auto-redirects authenticated candidates to the dashboard.
- **Automatic User Sync**: Upon logging in, the frontend passes Firebase ID tokens (`Authorization: Bearer <token>`) to the Node.js backend (`POST /api/users/sync`), creating and updating candidate progress in MySQL.

### 🎨 2. Modern Stripe/Notion-Inspired Light Theme
- Clean, bright aesthetic (`bg-slate-50`), high-contrast dark typography (`text-slate-900`), subtle glassmorphism cards, and glowing indigo/emerald action accents.

### 📚 3. Track A — Adaptive E-Learning Engine
- **Search & Caching**: Search any engineering topic (e.g. *"React Hooks"*, *"System Design"*). Backend checks MySQL `cached_videos` first to conserve YouTube API quota.
- **Gemini Syllabus Generator**: Dynamically generates 3-part structured learning modules covering core principles, production patterns, and diagnostics.
- **Knowledge Check Assessment**: Interactive video player paired with real-time NLP text response scoring.

### 🎙️ 4. Track B — AI Voice Mock Interview Room
- **SpeechSynthesis TTS**: AI interviewer reads technical questions aloud using natural English text-to-speech.
- **Native Audio Capture**: `useAudioRecorder` hook wraps browser `MediaRecorder` API with live timer and pulsing microphone ring.
- **Speech-to-Text & Scoring**: Converts candidate audio recordings using Deepgram STT and evaluates responses with Gemini AI rubric models.

### 📊 5. Diagnostic Feedback & Remediation Loop
- **Score Gauges**: SVG circular progress score indicator (Technical Accuracy) & Communication clarity bar.
- **Weakness Detection**: Red/yellow warning section highlighting detected knowledge gaps.
- **One-Click Remediation**: "Generate Remediation Task" button redirects candidates directly into targeted e-learning modules.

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
│   │   ├── components/                  # FeedbackModal (NLP score evaluation dialog)
│   │   ├── pages/                       # LandingView, Dashboard, ELearningView, InterviewRoom
│   │   └── routes/                      # Protected AppRoutes setup
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.ts                   # Vite proxy configuration (/api -> http://localhost:5000)
│
└── server/                              # Node.js SOA Express Backend
    ├── src/
    │   ├── config/                      # Database connection pool & Firebase Admin SDK setup
    │   ├── db/                          # Drizzle ORM MySQL schema definitions
    │   │   └── schema/                  # users.schema.ts, videos.schema.ts, etc.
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

## 📜 License
This project is licensed under the [MIT License](LICENSE).

# System Knowledge Base & Tech Stack

## 1. Core Technology Stack

### Frontend Layer (Client)
* **Framework:** React 18 (Vite) with strict TypeScript.
* **Styling:** Tailwind CSS (Modern Clean Light Theme: `bg-white`, `bg-slate-50`, `text-slate-900`, `indigo-600` accents).
* **Routing & Icons:** React Router v6 (`<ProtectedRoute>` architecture) + Lucide React.
* **Audio Capture & Synthesis:** 
  * `MediaRecorder` / Web Audio API for capturing raw microphone audio blobs.
  * Native Web Speech API (`window.speechSynthesis`) for zero-latency, zero-cost Text-to-Speech (TTS).

### Backend Layer (Server)
* **Runtime & Framework:** Node.js with Express.js.
* **Architecture Pattern:** Service-Oriented Architecture (SOA) divided into isolated domains:
  * `/api/users` (Identity & profile sync)
  * `/api/elearning` (Syllabus generation, video caching, quiz evaluation)
  * `/api/interview` (Stateful question generation & transcript evaluation)
* **Authentication:** Firebase Admin SDK (verifying JWT Bearer tokens passed from the Firebase Client SDK).

### Artificial Intelligence & External APIs
* **Core Reasoning & Grading Engine:** Google Gemini 2.5 Flash (`@google/generative-ai`) utilizing `responseSchema` for constrained JSON outputs.
* **Speech-to-Text (STT):** Deepgram Nova-2 acoustic model for low-latency transcription of user speech.
* **External Content Retrieval:** YouTube Data API v3 (`googleapis`) filtered for medium-length (4–20 min) technical tutorials.

### Data Persistence & Caching
* **Database:** MySQL relational database.
* **ORM:** Drizzle ORM for type-safe SQL queries and schema migrations.

---

## 2. Database Schema Reference
1. **`users`**: Stores `id`, `firebase_uid`, `email`, `performance_score`, and `created_at`.
2. **`interview_sessions` & `interview_records`**: Tracks job role, session score, spoken questions, Deepgram transcripts, tri-factor scores, and feedback summaries.
3. **`weaknesses`**: Tracks atomic concepts (`concept`), source (`interview` | `elearning`), `status` (`active` | `resolved`), and `remediation_task`.
4. **`cached_videos`**: Stores normalized `topic` keys, YouTube `video_id`, and `metadata` JSON to prevent API quota exhaustion.
5. **`quiz_submissions`**: Records e-learning test scores, pass/fail booleans, and detected weaknesses.

---

## 3. Architectural Comparison (Base Paper vs. SkillForge AI)
* **Base Paper (MAG-BERT-ARL):** Trimodal (Text + Audio + Video/OpenFace) offline batch classification. High GPU cost, static datasets, and no learning path after scoring.
* **SkillForge AI (Closed-Loop RAG):** Bimodal (Voice + Text) online interactive system. Low latency, schema-constrained LLM grading, and automated RAG-driven remediation.
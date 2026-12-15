# Execution Roadmap & Implementation Plan

## Phase 1: Foundation, Auth & Database Gateway (Completed)
- [x] Initialize Monorepo structure (`/client` with Vite + React + TS, `/server` with Node + Express + TS).
- [x] Configure MySQL connection and define Drizzle ORM schemas (`users`, `cached_videos`, `weaknesses`, `interview_sessions`).
- [x] Set up Firebase Client SDK on frontend and Firebase Admin SDK (`serviceAccountKey.json`) on backend.
- [x] Implement `verifyToken` middleware and `POST /api/users/sync` endpoint.

---

## Phase 2: Adaptive E-Learning Engine (Completed / Integrating)
- [x] Configure `@google/generative-ai` with strict JSON `responseSchema` for 3-part syllabus generation.
- [x] Build YouTube Data API v3 integration with MySQL L1 caching layer (`buildAdaptiveCurriculum`).
- [x] Implement post-video quiz generation (`GET /api/elearning/quiz`) and evaluation (`POST /api/elearning/quiz/submit`).
- [ ] Connect frontend `ELearningView.tsx` state machine (`WATCHING` $\rightarrow$ `TESTING` $\rightarrow$ `FEEDBACK`).

---

## Phase 3: Bimodal Voice Mock Interview Room (Next Up)
- [ ] **Backend STT Integration:** Set up Deepgram Nova-2 SDK to accept audio buffers from the frontend and return clean transcripts.
- [ ] **Stateful Interviewer Controller:** Build `POST /api/interview/start` and `POST /api/interview/respond` to maintain conversation history and dynamically adapt follow-up questions.
- [ ] **Tri-Factor Grading Engine:** Implement the weighted evaluation rubric and automatic logging to the MySQL `weaknesses` table when scores fall below $80$.
- [ ] **Frontend Audio Hooks:** Finalize `useSpeech` (TTS) and `useAudioRecorder` (MediaRecorder) in `InterviewRoom.tsx`.

---

## Phase 4: Closed-Loop Remediation Dashboard & Polish
- [ ] **Weakness Tracker UI:** Build a dedicated "Focus Areas" widget on `Dashboard.tsx` displaying `active` weaknesses from MySQL.
- [ ] **One-Click Remediation Flow:** Allow users to click an active weakness to launch the RAG-retrieved YouTube tutorial and micro-task directly from their dashboard.
- [ ] **UI/UX Audit:** Verify strict adherence to the Clean Light SaaS theme across all routes, ensuring zero dark-mode remnants, responsive layouts, and smooth loading states.
- [ ] **Academic Documentation:** Export final architecture diagrams and comparison tables for project defense.

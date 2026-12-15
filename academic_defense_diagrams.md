# SkillForge AI — Academic Defense Diagrams & Architectural Comparison

## 1. End-to-End System Architecture

```mermaid
flowchart TD
    U["Candidate Browser (React 18 + Vite + TypeScript)"] -->|Firebase JWT Auth| FA["Firebase Auth"]
    U -->|Web Speech TTS + MediaRecorder| AUDIO["Bimodal Voice & Text Capture"]
    U -->|HTTPS REST + Multipart Audio/Resume| API["Express.js SOA Gateway (/api)"]

    API -->|verifyToken| AUTH["Firebase Admin SDK"]
    API --> US["/api/users (Sync, Dashboard, Settings, Weaknesses)"]
    API --> EL["/api/elearning (8-Module Syllabus, Gated Quizzes, Progress)"]
    API --> CT["/api/content (L1 MySQL Cache -> YouTube Data API v3)"]
    API --> IV["/api/interview (10-15 Qs + Resume Deep Dive + STT + Evaluation)"]
    API --> EV["/api/evaluation (Tri-Factor Rubric Engine)"]

    IV -->|Audio Buffer| DG["Deepgram Nova-2 STT"]
    IV -->|Prompt + JSON responseSchema| GM["Google Gemini 2.5 Flash"]
    EV -->|Constrained JSON| GM
    EL -->|Constrained JSON| GM
    CT -->|L2 Miss| YT["YouTube Data API v3"]

    US --> DB[("MySQL 8.0 + Drizzle ORM")]
    EL --> DB
    CT --> DB
    IV --> DB
    EV --> DB
```

---

## 2. Closed-Loop Adaptive Remediation Sequence

```mermaid
sequenceDiagram
    actor C as Candidate
    participant FE as React Client
    participant BE as Express SOA Backend
    participant DG as Deepgram Nova-2
    participant GM as Gemini 2.5 Flash
    participant DB as MySQL (Drizzle ORM)

    C->>FE: Start 10-15 Q Mock Interview (Optional Resume + Description)
    FE->>BE: POST /api/interview/start
    BE->>GM: Generate Resume Deep Dive + Role Questions (JSON Schema)
    GM-->>BE: Structured Questions
    BE->>DB: INSERT interviews
    BE-->>FE: Question List

    loop For Each Question (1..N)
        FE->>C: Speak Question (Web Speech API)
        C->>FE: Record Voice or Type Answer
        FE->>BE: POST /api/interview/answer-audio (or answer-text)
        BE->>DG: Transcribe Audio Buffer
        DG-->>BE: Clean Transcript
        BE->>DB: Update Question Transcript
    end

    FE->>BE: POST /api/interview/complete
    BE->>GM: Batch Tri-Factor Evaluation (SESSION_EVALUATION_SCHEMA)
    GM-->>BE: Per-Question Scores & Detected Weaknesses
    BE->>DB: Save interview_records & active weaknesses (< 80%)
    BE-->>FE: Composite Score + Breakdown + Report

    C->>FE: Click "Launch Remediation" on Dashboard
    FE->>BE: GET /api/content/videos?q=topic&count=8
    BE->>DB: Check cached_videos (L1 Cache)
    BE-->>FE: 8 Progressive Modules + Videos
    loop Sequential Locked Videos (1..8)
        C->>FE: Watch Video -> Pass 4-Q Test (>= 80%)
        FE->>BE: PUT /api/elearning/progress
    end
    C->>FE: Complete 20-Question Master Quiz
    FE->>BE: POST /api/elearning/quiz/submit
    BE->>DB: Mark Weakness "resolved" (>= 80%)
    FE->>C: "Ready for Interview" CTA -> /interview
```

---

## 3. Relational Database Entity-Relationship Diagram

```mermaid
erDiagram
    USERS ||--o{ INTERVIEWS : "starts"
    USERS ||--o{ INTERVIEW_RECORDS : "answers"
    USERS ||--o{ WEAKNESSES : "tracks"
    USERS ||--o{ QUIZ_SUBMISSIONS : "submits"
    USERS ||--o{ ELEARNING_PROGRESS : "unlocks"
    INTERVIEWS ||--o{ INTERVIEW_RECORDS : "contains"

    USERS {
        int id PK
        varchar firebase_uid UK
        varchar email
        varchar display_name
        int performance_score
        varchar target_role
        varchar target_level
        int default_question_count
        boolean tts_auto_read
        varchar tts_rate
        text saved_resume_text
    }

    INTERVIEWS {
        varchar id PK
        varchar user_id
        varchar title
        varchar role
        varchar experience_level
        text description
        varchar status
        json questions
    }

    INTERVIEW_RECORDS {
        int id PK
        varchar interview_id
        varchar user_id
        varchar question_id
        text question_text
        text transcript
        int technical_score
        int completeness_score
        int communication_score
        int composite_score
    }

    WEAKNESSES {
        int id PK
        varchar user_id
        varchar topic
        varchar category
        text description
        varchar severity
        varchar source
        varchar status
        int score
    }

    CACHED_VIDEOS {
        int id PK
        varchar topic UK
        varchar video_id
        json metadata
    }

    QUIZ_SUBMISSIONS {
        int id PK
        varchar user_id
        varchar topic
        int score
        boolean passed
    }

    ELEARNING_PROGRESS {
        int id PK
        varchar user_id
        varchar topic
        int unlocked_up_to_index
        json completed_modules
        int master_quiz_score
        boolean master_quiz_passed
    }
```

---

## 4. Tri-Factor Evaluation Rubric & Architectural Comparison

$$\text{Composite Score} = \text{round}\big(0.50 \times \text{Technical Accuracy} + 0.30 \times \text{Completeness} + 0.20 \times \text{Communication}\big)$$

| Dimension | Base Paper (`MAG-BERT-ARL`) | **SkillForge AI (Implemented System)** |
| :--- | :--- | :--- |
| **Input Modalities** | Trimodal (Text + Audio + Video / OpenFace) | Bimodal Online (Voice Audio + Text + Resume PDF/Text) |
| **Execution Mode** | Offline batch classification on static datasets | Real-time interactive sessions (`10–15` Qs + TTS/STT) |
| **Compute & Cost** | High GPU overhead for multimodal transformers | Zero-GPU serverless APIs (Gemini 2.5 Flash, Deepgram Nova-2, Web Speech) |
| **Output Determinism** | Unconstrained regression/classification heads | Strict JSON `responseSchema` enforcement |
| **Post-Evaluation Action** | Static score only (dead-end assessment) | Closed-loop RAG remediation (8-video locked path + 20-Q Master Quiz) |
| **Content Caching** | None | MySQL L1 cache (`cached_videos`) before YouTube Data API v3 |

# Core Methodologies & Operational Processes

## 1. Closed-Loop Bimodal Adaptive Methodology
Unlike linear e-learning platforms, SkillForge operates as a continuous state machine:

```text
[ User Voice / Text Input ]
            │
            ▼
[ Stage 1: Bimodal Capture & Transcription ] (Web Audio API + Deepgram STT)
            │
            ▼
[ Stage 2: Schema-Constrained Semantic Evaluation ] (Gemini 2.5 Flash)
            │
      ┌─────┴────────────────────────┐
      ▼                              ▼
Score >= 80 (Mastery)          Score < 80 (Remediation Triggered)
      │                              │
Level Advanced                       ▼
                         [ Stage 3: Atomic Weakness Isolation ] 
                                     │
                                     ▼
                         [ Stage 4: Cache-Optimized RAG Retrieval ] (MySQL Cache ➔ YouTube API)
                                     │
                                     ▼
                         [ Stage 5: Targeted Micro-Task & Re-Evaluation ]
                                     │
                               (Loop Closes)
```

---

## 2. Tri-Factor Semantic Evaluation Process
Every spoken interview answer or written quiz response is evaluated by Gemini 2.5 Flash across three weighted metrics (each scored $0$ to $100$):

1. **Technical Accuracy ($50\%$):** Factual correctness and adherence to canonical computer science principles.
2. **Completeness ($30\%$):** Coverage of hidden `expected_technical_concepts` generated alongside the question.
3. **Communication & Delivery ($20\%$):** Clarity, conciseness, and structural coherence of the transcript.

$$\text{Composite Score} = (0.5 \times \text{Technical}) + (0.3 \times \text{Completeness}) + (0.2 \times \text{Communication})$$

---

## 3. Cache-Optimized RAG Pipeline
When a user scores $< 80$, the system prevents AI hallucinations by grounding remediation in real educational media:
1. **Atomic Extraction:** Gemini isolates the exact missing concept (e.g., `"React useEffect cleanup function"`) and logs it to the MySQL `weaknesses` table as `active`.
2. **L1 Cache Lookup:** The backend queries MySQL `cached_videos` for the normalized concept string.
3. **L2 External Retrieval:** On a cache miss, the server queries YouTube Data API v3, retrieves the top tutorial, and inserts it into `cached_videos`.
4. **Prompt Augmentation:** The retrieved video title and metadata are injected into a Gemini prompt to generate a targeted 2-question micro-task.
5. **Status Convergence:** Passing the micro-task ($\ge 80$) updates the weakness record from `active` to `resolved`.

---

## 4. E-Learning Module State Progression
1. **`WATCHING`:** User watches the embedded YouTube video; the test button unlocks upon completion.
2. **`TESTING`:** Frontend fetches scenario-based questions via `GET /api/elearning/quiz`.
3. **`FEEDBACK`:** Answers are graded via `POST /api/elearning/quiz/submit`, either unlocking the next syllabus module or triggering a micro-review task.
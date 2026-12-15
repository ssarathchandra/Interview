# Project Goals & Objectives: SkillForge AI

## 1. Project Identity
* **Formal Title:** Adaptive Bimodal Mock Interview and E-Learning System using RAG and Schema-Constrained LLMs
* **Product Name:** SkillForge AI
* **Core Mission:** Eliminate static, dead-end technical assessments by creating an online, closed-loop adaptive learning engine that diagnoses granular knowledge gaps and delivers immediate, personalized remediation.

---

## 2. Primary Objectives
1. **Real-Time Bimodal Simulation:** Enable low-latency, voice-driven mock interviews (Audio + Text) that dynamically adapt question difficulty based on user responses.
2. **Deterministic AI Evaluation:** Enforce strict JSON Schema decoding on Large Language Models to ensure $100\%$ deterministic parsing of scores, rubrics, and detected knowledge gaps.
3. **Closed-Loop Adaptive Remediation:** Automatically route users who score below the mastery threshold ($< 80\%$) into a Retrieval-Augmented Generation (RAG) pipeline that retrieves targeted tutorials and generates custom micro-tasks.
4. **Zero-Cost, Quota-Optimized Architecture:** Leverage browser-native speech synthesis, free-tier AI models, and a relational MySQL caching layer to minimize external API calls and infrastructure overhead.
5. **Modern SaaS User Experience:** Deliver a high-contrast, light-mode interface (inspired by Stripe and Notion) that keeps learners focused and distraction-free.

---

## 3. Target Performance & Success Metrics
* **Mastery Threshold:** $\ge 80 / 100$ composite score required to advance modules or clear flagged weaknesses.
* **Schema Reliability:** $100\%$ deterministic JSON payload validation from Gemini 2.5 Flash.
* **End-to-End Voice Latency:** $\le 2.5\text{ seconds}$ from microphone stop to transcript generation and AI evaluation.
* **Cache Hit Efficiency:** Persist YouTube Data API results in MySQL to achieve zero redundant API calls for recurring technical topics.
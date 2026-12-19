import { and, eq } from 'drizzle-orm';
import { db } from '../../db/index';
import { interviews, InterviewSelect } from '../../db/schema/interviews.schema';
import { usersTable } from '../../db/schema/users.schema';
import { interviewRecordsTable, weaknessesTable } from '../../db/schema/weaknesses.schema';
import { generateStructuredGeminiJSON, generateStructuredGeminiJSONFromParts } from '../../integrations/gemini.client';
import { transcribeAudioBuffer } from '../../integrations/deepgram.client';
import { CreateInterviewDTO, QuestionDTO } from '../../types/interview.types';
import {
  FOLLOWUP_QUESTION_SCHEMA,
  INTERVIEW_QUESTIONS_SCHEMA,
  SESSION_EVALUATION_SCHEMA,
} from '../evaluation/prompts/rubric.schema';
import { EvaluationService } from '../evaluation/evaluation.service';
import type { EvaluationResultDTO } from '../../types/evaluation.types';

function clampCount(requested?: number): number {
  const n = Number(requested || 12);
  if (!Number.isFinite(n)) return 12;
  return Math.max(10, Math.min(15, Math.round(n)));
}

function buildFallbackQuestionBank(role: string): QuestionDTO[] {
  return [
    {
      id: 'q1',
      question: `How do you design scalable, fault-tolerant architectures for ${role}?`,
      category: 'System Design',
      expectedKeyPoints: ['Stateless scaling', 'Caching strategy', 'Failure isolation', 'Observability'],
    },
    {
      id: 'q2',
      question: 'Describe how you diagnose and resolve a production latency or memory bottleneck.',
      category: 'Debugging & Diagnostics',
      expectedKeyPoints: ['Profiling & APM', 'Memory/CPU snapshots', 'Root cause analysis', 'Verification'],
    },
    {
      id: 'q3',
      question: `What trade-offs do you evaluate when choosing concurrency or state management patterns in ${role}?`,
      category: 'Concurrency & State',
      expectedKeyPoints: ['Consistency', 'Race condition prevention', 'Latency vs throughput'],
    },
    {
      id: 'q4',
      question: 'Explain how you structure automated testing (unit, integration, end-to-end) for critical paths.',
      category: 'Testing & Quality',
      expectedKeyPoints: ['Test pyramid', 'Mocking boundaries', 'Deterministic CI checks'],
    },
    {
      id: 'q5',
      question: 'How do you handle backward-compatible API or schema evolution without downtime?',
      category: 'Data & API Evolution',
      expectedKeyPoints: ['Versioning', 'Expand-and-contract migrations', 'Graceful deprecation'],
    },
    {
      id: 'q6',
      question: 'Describe a security vulnerability you prevented or mitigated and how you hardened the system.',
      category: 'Application Security',
      expectedKeyPoints: ['Input validation', 'AuthZ/AuthN', 'Least privilege', 'Audit logging'],
    },
    {
      id: 'q7',
      question: 'How do you design caching layers and prevent cache stampedes or stale reads?',
      category: 'Caching & Performance',
      expectedKeyPoints: ['TTL & invalidation', 'Write-through vs write-back', 'Distributed locks'],
    },
    {
      id: 'q8',
      question: 'Explain how you implement rate limiting, retries, and circuit breakers for external dependencies.',
      category: 'Resilience',
      expectedKeyPoints: ['Exponential backoff with jitter', 'Circuit breaker states', 'Idempotency keys'],
    },
    {
      id: 'q9',
      question: 'What observability signals (logs, metrics, traces) do you instrument before launching a new service?',
      category: 'Observability',
      expectedKeyPoints: ['Structured logging', 'RED/USE metrics', 'Distributed tracing', 'SLOs'],
    },
    {
      id: 'q10',
      question: 'Walk through how you optimize database queries and indexing for high-read vs high-write workloads.',
      category: 'Database Engineering',
      expectedKeyPoints: ['Composite indexes', 'Query plans', 'Read replicas', 'Partitioning'],
    },
    {
      id: 'q11',
      question: 'How do you manage asynchronous background jobs, dead-letter queues, and duplicate message delivery?',
      category: 'Distributed Systems',
      expectedKeyPoints: ['At-least-once delivery', 'Idempotent consumers', 'DLQ replay'],
    },
    {
      id: 'q12',
      question: 'Describe how you conduct code reviews and balance delivery speed with long-term maintainability.',
      category: 'Engineering Craft',
      expectedKeyPoints: ['Modularity', 'Clear interfaces', 'Actionable feedback', 'Tech debt tracking'],
    },
    {
      id: 'q13',
      question: 'How do you design feature flags and canary rollouts to minimize blast radius in production?',
      category: 'Release Engineering',
      expectedKeyPoints: ['Progressive delivery', 'Automated rollback', 'Telemetry gates'],
    },
    {
      id: 'q14',
      question: 'Explain a complex technical trade-off you made under tight deadlines and how you would revisit it.',
      category: 'Architecture & Judgment',
      expectedKeyPoints: ['Constraints', 'Alternatives considered', 'Post-launch iteration'],
    },
    {
      id: 'q15',
      question: `What recent best practices or runtime improvements in ${role} have had the biggest impact on your work?`,
      category: 'Domain Depth',
      expectedKeyPoints: ['Concrete examples', 'Measurable impact', 'Adoption trade-offs'],
    },
  ];
}

function buildCodingFallbackQuestions(role: string): QuestionDTO[] {
  return [
    {
      id: 'code-q1',
      question:
        'Implement an LRU (Least Recently Used) Cache with O(1) get(key) and put(key, value) operations. Include capacity eviction and edge-case handling.',
      category: 'Live Coding Challenge',
      questionType: 'coding',
      expectedKeyPoints: [
        'O(1) lookup and eviction',
        'Hash map + doubly linked list or ordered map',
        'Capacity <= 0 or update existing key edge cases',
      ],
    },
    {
      id: 'code-q2',
      question: `Write a thread-safe / async-safe rate limiter (Token Bucket or Sliding Window) for ${role} API requests that allows N requests per T seconds.`,
      category: 'Live Coding Challenge',
      questionType: 'coding',
      expectedKeyPoints: [
        'Window/token tracking per client key',
        'Clean time complexity and memory cleanup',
        'Boundary conditions at window reset',
      ],
    },
    {
      id: 'code-q3',
      question:
        'Given an array of intervals [start, end], write a function to merge all overlapping intervals and return the sorted non-overlapping result.',
      category: 'Live Coding Challenge',
      questionType: 'coding',
      expectedKeyPoints: [
        'Sort by start time O(n log n)',
        'Linear merge pass O(n)',
        'Empty or single-element edge cases',
      ],
    },
  ];
}

export class InterviewService {
  static async generateResumeQuestions(
    role: string,
    experienceLevel: string,
    resumeText?: string,
    resumeFile?: { buffer: Buffer; mimetype: string; originalname: string },
    targetCount = 5
  ): Promise<QuestionDTO[]> {
    const count = Math.max(4, Math.min(5, targetCount));
    const instruction = `
You are a senior technical interviewer interviewing a ${experienceLevel} ${role}.
Carefully read the candidate's resume below and generate exactly ${count} targeted, specific interview questions grounded directly in their projects, technologies, architecture decisions, and measurable claims.
Set "category" to "Resume Deep Dive" for each question, and provide 3-4 "expectedKeyPoints" per question.
`;

    try {
      let generated: QuestionDTO[] = [];
      if (resumeFile && resumeFile.mimetype === 'application/pdf') {
        generated = await generateStructuredGeminiJSONFromParts<QuestionDTO[]>(
          [
            instruction,
            {
              inlineData: {
                mimeType: 'application/pdf',
                data: resumeFile.buffer.toString('base64'),
              },
            },
          ],
          INTERVIEW_QUESTIONS_SCHEMA
        );
      } else {
        const textContent =
          resumeText?.trim() ||
          (resumeFile ? resumeFile.buffer.toString('utf-8') : '');
        if (!textContent) return [];

        generated = await generateStructuredGeminiJSON<QuestionDTO[]>(
          `${instruction}\n\nCandidate Resume:\n${textContent.slice(0, 15000)}`,
          INTERVIEW_QUESTIONS_SCHEMA
        );
      }

      if (Array.isArray(generated) && generated.length > 0) {
        return generated.slice(0, count).map((q, idx) => ({
          id: `resume-q${idx + 1}`,
          question: q.question,
          category: q.category || 'Resume Deep Dive',
          expectedKeyPoints: Array.isArray(q.expectedKeyPoints) ? q.expectedKeyPoints : [],
        }));
      }
    } catch (error) {
      console.warn('Gemini resume question generation fallback:', error);
    }

    return [
      {
        id: 'resume-q1',
        question: 'Walk me through the most technically challenging project on your resume and the architecture decisions you owned.',
        category: 'Resume Deep Dive',
        expectedKeyPoints: ['Problem scope', 'Trade-offs', 'Architecture ownership', 'Measurable outcome'],
      },
      {
        id: 'resume-q2',
        question: 'On your resume, which performance or scalability bottleneck did you solve, and how did you verify the improvement?',
        category: 'Resume Deep Dive',
        expectedKeyPoints: ['Baseline metrics', 'Root cause', 'Optimization technique', 'Before/after results'],
      },
      {
        id: 'resume-q3',
        question: 'Describe a production failure or bug from your past experience and what safeguards you added afterward.',
        category: 'Resume Deep Dive',
        expectedKeyPoints: ['Incident triage', 'Root cause', 'Preventive tests/alerts'],
      },
      {
        id: 'resume-q4',
        question: 'Looking at your primary tech stack, what limitations did you hit and how would you redesign it today?',
        category: 'Resume Deep Dive',
        expectedKeyPoints: ['Stack limitations', 'Alternative patterns', 'Migration strategy'],
      },
    ];
  }

  static async createSession(
    userId: string,
    dto: CreateInterviewDTO,
    resumeFile?: { buffer: Buffer; mimetype: string; originalname: string }
  ): Promise<InterviewSelect> {
    const { title, role, experienceLevel, description, resumeText } = dto;
    const count = clampCount(dto.numberOfQuestions);

    const hasBinaryResume = Boolean(
      resumeFile && resumeFile.buffer && resumeFile.buffer.length > 0 && resumeFile.mimetype === 'application/pdf'
    );
    const inlineResumeText = (
      resumeText?.trim() ||
      (resumeFile && resumeFile.mimetype !== 'application/pdf'
        ? resumeFile.buffer.toString('utf-8').trim()
        : '')
    ).slice(0, 8000);
    const hasTextResume = inlineResumeText.length > 20;

    const descriptionNote = description?.trim()
      ? `\nFocus / Job Description: "${description.trim()}"`
      : '';

    const normalizeQuestions = (items: QuestionDTO[], limit: number): QuestionDTO[] =>
      items.slice(0, limit).map((q, idx) => ({
        id: q.id || `q${idx + 1}`,
        question: q.question,
        category: q.category || role,
        questionType:
          q.questionType === 'coding' ||
          (q.category || '').toLowerCase().includes('coding')
            ? 'coding'
            : 'verbal',
        expectedKeyPoints: Array.isArray(q.expectedKeyPoints) ? q.expectedKeyPoints : [],
      }));

    let resumeQuestions: QuestionDTO[] = [];
    let coreQuestions: QuestionDTO[] = [];

    if (hasBinaryResume) {
      // Run PDF resume deep-dive and core+coding questions IN PARALLEL for half the latency
      const remainingCount = Math.max(5, count - 5);
      const corePrompt = `Generate ${remainingCount} concise technical interview questions for a ${experienceLevel} ${role}.${descriptionNote}
Include at least 2 hands-on coding problems ("questionType":"coding", "category":"Live Coding Challenge") and the rest "questionType":"verbal".
Keep questions crisp and expectedKeyPoints to 3 short items each.`;

      const [rQs, cQs] = await Promise.all([
        this.generateResumeQuestions(role, experienceLevel, undefined, resumeFile, 5),
        generateStructuredGeminiJSON<QuestionDTO[]>(corePrompt, INTERVIEW_QUESTIONS_SCHEMA, 8000)
          .then((res) => (Array.isArray(res) ? normalizeQuestions(res, remainingCount) : []))
          .catch((err) => {
            console.warn('Gemini core question generation fallback:', err);
            return [] as QuestionDTO[];
          }),
      ]);
      resumeQuestions = rQs;
      coreQuestions = cQs;
    } else {
      // Single fast Gemini call for all questions (including text resume if provided)
      const resumeBlock = hasTextResume
        ? `\nCandidate Resume:\n"""${inlineResumeText}"""\nInclude 4-5 "Resume Deep Dive" questions grounded in their resume projects/skills.`
        : '';

      const prompt = `Generate ${count} concise technical interview questions for a ${experienceLevel} ${role}.${descriptionNote}${resumeBlock}
Include at least 2 hands-on coding problems ("questionType":"coding", "category":"Live Coding Challenge") and the rest "questionType":"verbal".
Keep questions crisp and expectedKeyPoints to 3 short items each.`;

      try {
        const generated = await generateStructuredGeminiJSON<QuestionDTO[]>(
          prompt,
          INTERVIEW_QUESTIONS_SCHEMA,
          8000
        );
        if (Array.isArray(generated)) {
          coreQuestions = normalizeQuestions(generated, count);
        }
      } catch (error) {
        console.warn('Gemini question generation fallback:', error);
      }
    }

    let questionsList: QuestionDTO[] = [...resumeQuestions, ...coreQuestions];

    // Guarantee at least 2 coding questions in every interview session
    const existingCodingCount = questionsList.filter(
      (q) => q.questionType === 'coding'
    ).length;
    if (existingCodingCount < 2) {
      const neededCoding = 2 - existingCodingCount;
      const codingBank = buildCodingFallbackQuestions(role).slice(0, neededCoding);
      // Place coding questions cleanly inside the session without exceeding count
      const nonCoding = questionsList.slice(0, Math.max(0, count - codingBank.length));
      questionsList = [...nonCoding, ...codingBank];
    }

    // Guarantee we always have the full 10-15 questions requested
    if (questionsList.length < count) {
      const bank = buildFallbackQuestionBank(role);
      for (const fallbackQ of bank) {
        if (questionsList.length >= count) break;
        const alreadyIncluded = questionsList.some(
          (q) => q.question.toLowerCase() === fallbackQ.question.toLowerCase()
        );
        if (!alreadyIncluded) {
          questionsList.push({
            ...fallbackQ,
            id: `q${questionsList.length + 1}`,
          });
        }
      }
    }

    questionsList = questionsList.slice(0, count).map((q, idx) => ({
      ...q,
      id: `q${idx + 1}`,
    }));

    const interviewId = globalThis.crypto.randomUUID();
    const createdAt = new Date();
    const newInterview: InterviewSelect = {
      id: interviewId,
      userId,
      title,
      role,
      experienceLevel,
      description: description?.trim() || null,
      status: 'in_progress',
      questions: questionsList,
      createdAt,
    };

    await db.insert(interviews).values(newInterview);
    return newInterview;
  }

  static async processAudioAnswer(
    interviewId: string,
    questionId: string,
    audioBuffer: Buffer,
    mimetype: string
  ) {
    const session = (await db.select().from(interviews).where(eq(interviews.id, interviewId)))[0];
    if (!session) {
      throw new Error('Interview session not found');
    }

    let transcriptText = '';
    try {
      transcriptText = await transcribeAudioBuffer(audioBuffer, mimetype);
    } catch (error) {
      console.warn('Deepgram transcription warning:', error);
    }

    if (!transcriptText) {
      transcriptText = '[No speech detected in audio recording]';
    }

    const updatedQuestions = (session.questions || []).map((q: QuestionDTO) => {
      if (q.id === questionId) {
        return {
          ...q,
          userAnswerTranscript: transcriptText,
        };
      }
      return q;
    });

    await db
      .update(interviews)
      .set({ questions: updatedQuestions })
      .where(eq(interviews.id, interviewId));

    return {
      questionId,
      transcript: transcriptText,
    };
  }

  static async saveTextAnswer(interviewId: string, questionId: string, answerText: string) {
    const session = (await db.select().from(interviews).where(eq(interviews.id, interviewId)))[0];
    if (!session) {
      throw new Error('Interview session not found');
    }

    const updatedQuestions = (session.questions || []).map((q: QuestionDTO) => {
      if (q.id === questionId) {
        return {
          ...q,
          userAnswerTranscript: answerText.trim(),
        };
      }
      return q;
    });

    await db
      .update(interviews)
      .set({ questions: updatedQuestions })
      .where(eq(interviews.id, interviewId));

    return {
      questionId,
      transcript: answerText.trim(),
    };
  }

  static async respondAndEvaluate(params: {
    userId: string;
    interviewId: string;
    questionId: string;
    audioBuffer?: Buffer;
    mimetype?: string;
    answerText?: string;
  }) {
    const { userId, interviewId, questionId, audioBuffer, mimetype, answerText } = params;
    const session = await this.getSession(interviewId);
    if (!session) {
      throw new Error('Interview session not found');
    }

    let transcript = answerText?.trim() || '';
    if (audioBuffer) {
      const audioRes = await this.processAudioAnswer(
        interviewId,
        questionId,
        audioBuffer,
        mimetype || 'audio/webm'
      );
      transcript = audioRes.transcript;
    } else if (transcript) {
      await this.saveTextAnswer(interviewId, questionId, transcript);
    }

    const currentQuestions = session.questions || [];
    const currentQ = currentQuestions.find((q) => q.id === questionId) || currentQuestions[0];
    const questionPrompt = currentQ?.question || 'Explain your engineering approach.';

    const evaluation = await EvaluationService.evaluateAnswer({
      userId,
      question: questionPrompt,
      candidateAnswerText: transcript,
      role: session.role,
      experienceLevel: session.experienceLevel,
      expectedKeyPoints: currentQ?.expectedKeyPoints,
      source: 'interview',
      interviewId,
      questionId,
    });

    let followUpQuestion: QuestionDTO | null = null;
    if (!evaluation.masteryAchieved && currentQuestions.length < 15) {
      try {
        followUpQuestion = await generateStructuredGeminiJSON<QuestionDTO>(
          `The ${session.experienceLevel} ${session.role} candidate scored ${evaluation.overallScore}/100 on "${questionPrompt}". Their transcript was: "${transcript}". Generate 1 concise adaptive follow-up question probing the missed concept with id "followup-${Date.now()}".`,
          FOLLOWUP_QUESTION_SCHEMA
        );
        const nextQuestions = [...currentQuestions, followUpQuestion];
        await db
          .update(interviews)
          .set({ questions: nextQuestions })
          .where(eq(interviews.id, interviewId));
      } catch (err) {
        console.warn('Follow-up question generation skipped:', err);
      }
    }

    return {
      questionId,
      transcript,
      evaluation,
      followUpQuestion,
    };
  }

  static async completeAndEvaluateSession(
    userId: string,
    interviewId: string
  ): Promise<{
    interviewId: string;
    answeredCount: number;
    totalQuestions: number;
    evaluation: EvaluationResultDTO;
    perQuestionBreakdown: Array<{
      questionId: string;
      question: string;
      category: string;
      transcript: string;
      technicalAccuracyScore: number;
      completenessScore: number;
      communicationClarityScore: number;
      compositeScore: number;
      note: string;
    }>;
  }> {
    const session = await this.getSession(interviewId);
    if (!session) {
      throw new Error('Interview session not found');
    }

    const allQuestions = session.questions || [];
    const answeredQuestions = allQuestions.filter(
      (q) =>
        q.userAnswerTranscript &&
        q.userAnswerTranscript.trim().length > 0 &&
        !q.userAnswerTranscript.startsWith('[No speech detected')
    );

    const qaBlock = allQuestions
      .map((q, idx) => {
        const ans = q.userAnswerTranscript?.trim() || '[UNANSWERED]';
        const keyPts = (q.expectedKeyPoints || []).join(', ');
        return `Q${idx + 1} (id=${q.id}, category=${q.category}, expectedKeyPoints=[${keyPts}]): ${q.question}\nCandidate Transcript: ${ans}`;
      })
      .join('\n\n');

    type RawSessionEval = {
      perQuestionScores: Array<{
        questionId: string;
        technicalAccuracyScore: number;
        completenessScore: number;
        communicationClarityScore: number;
        note: string;
      }>;
      keyStrengths: string[];
      areasToImprove: string[];
      detailedFeedback: string;
      detectedWeaknesses: Array<{
        topic: string;
        category: string;
        description: string;
        severity: 'low' | 'medium' | 'high';
      }>;
    };

    const prompt = `
You are a principal engineering interviewer evaluating a completed ${session.experienceLevel} ${session.role} mock interview (${allQuestions.length} questions total, ${answeredQuestions.length} answered).
Score EVERY question in perQuestionScores accurately from 0-100 on:
- technicalAccuracyScore (factual correctness & depth)
- completenessScore (coverage of expectedKeyPoints)
- communicationClarityScore (structure, clarity, conciseness)

STRICT SCORING RULES:
- If a question's transcript is "[UNANSWERED]" or "[No speech detected in audio recording]" or fewer than 5 meaningful words, score all 3 metrics as 0.
- Do NOT inflate scores for vague or superficial one-sentence answers (score 30-55).
- Reserve 80-100 strictly for accurate, well-structured answers covering concrete trade-offs and expectedKeyPoints.

Interview Q&A Transcripts:
${qaBlock}
`;

    let rawEval: RawSessionEval;
    try {
      rawEval = await generateStructuredGeminiJSON<RawSessionEval>(
        prompt,
        SESSION_EVALUATION_SCHEMA
      );
    } catch (error) {
      console.warn('Gemini full-session evaluation fallback:', error);
      rawEval = {
        perQuestionScores: allQuestions.map((q) => {
          const text = (q.userAnswerTranscript || '').trim();
          const isMissing = !text || text.startsWith('[No speech detected');
          const words = isMissing ? 0 : text.split(/\s+/).filter(Boolean).length;
          const score = isMissing || words < 5 ? 0 : Math.min(82, Math.max(40, 35 + words));
          return {
            questionId: q.id,
            technicalAccuracyScore: score,
            completenessScore: isMissing ? 0 : Math.max(30, score - 6),
            communicationClarityScore: isMissing ? 0 : Math.min(88, score + 4),
            note: isMissing
              ? 'No spoken response recorded for this question.'
              : 'Evaluated based on recorded transcript length and clarity.',
          };
        }),
        keyStrengths:
          answeredQuestions.length > 0
            ? [`Completed ${answeredQuestions.length} of ${allQuestions.length} interview prompts.`]
            : ['Started the mock interview session.'],
        areasToImprove: [
          'Provide concrete architectural trade-offs, failure modes, and metrics in each answer.',
        ],
        detailedFeedback: `Completed ${answeredQuestions.length}/${allQuestions.length} questions for ${session.role}.`,
        detectedWeaknesses:
          answeredQuestions.length < allQuestions.length
            ? [
                {
                  topic: `${session.role} End-to-End Coverage`,
                  category: session.role,
                  description: `${allQuestions.length - answeredQuestions.length} questions were left unanswered.`,
                  severity: 'high',
                },
              ]
            : [],
      };
    }

    const scoreById = new Map(
      (rawEval.perQuestionScores || []).map((s) => [s.questionId, s])
    );

    const perQuestionBreakdown = allQuestions.map((q) => {
      const transcript = (q.userAnswerTranscript || '').trim();
      const isEmpty =
        !transcript ||
        transcript.startsWith('[No speech detected') ||
        transcript.split(/\s+/).filter(Boolean).length < 3;

      const s = scoreById.get(q.id);
      const tech = isEmpty ? 0 : clampScore(s?.technicalAccuracyScore ?? 0);
      const comp = isEmpty ? 0 : clampScore(s?.completenessScore ?? 0);
      const comm = isEmpty ? 0 : clampScore(s?.communicationClarityScore ?? 0);
      const composite = Math.round(0.5 * tech + 0.3 * comp + 0.2 * comm);

      return {
        questionId: q.id,
        question: q.question,
        category: q.category,
        transcript: transcript || '[Unanswered]',
        technicalAccuracyScore: tech,
        completenessScore: comp,
        communicationClarityScore: comm,
        compositeScore: composite,
        note: isEmpty ? 'No valid response recorded.' : s?.note || '',
      };
    });

    // Aggregate mathematically across all questions (so skipped questions accurately lower the session score)
    const denominator = perQuestionBreakdown.length || 1;
    const avgTech = Math.round(
      perQuestionBreakdown.reduce((acc, item) => acc + item.technicalAccuracyScore, 0) / denominator
    );
    const avgComp = Math.round(
      perQuestionBreakdown.reduce((acc, item) => acc + item.completenessScore, 0) / denominator
    );
    const avgComm = Math.round(
      perQuestionBreakdown.reduce((acc, item) => acc + item.communicationClarityScore, 0) / denominator
    );
    const overallScore = Math.round(0.5 * avgTech + 0.3 * avgComp + 0.2 * avgComm);
    const masteryAchieved = overallScore >= 80;

    const evaluation: EvaluationResultDTO = {
      overallScore,
      technicalAccuracyScore: avgTech,
      completenessScore: avgComp,
      communicationClarityScore: avgComm,
      relevanceScore: avgComp,
      keyStrengths: rawEval.keyStrengths || [],
      areasToImprove: rawEval.areasToImprove || [],
      detailedFeedback: rawEval.detailedFeedback || '',
      detectedWeaknesses: rawEval.detectedWeaknesses || [],
      masteryAchieved,
    };

    // Persist per-question records in interview_records
    for (const item of perQuestionBreakdown) {
      await db.insert(interviewRecordsTable).values({
        interviewId,
        userId,
        questionId: item.questionId,
        questionText: item.question,
        transcript: item.transcript,
        technicalScore: item.technicalAccuracyScore,
        completenessScore: item.completenessScore,
        communicationScore: item.communicationClarityScore,
        compositeScore: item.compositeScore,
        feedback: { note: item.note },
      });
    }

    // Mark session completed and update user's overall performance score
    await db
      .update(interviews)
      .set({ status: 'completed' })
      .where(eq(interviews.id, interviewId));

    await db
      .update(usersTable)
      .set({ performanceScore: overallScore })
      .where(eq(usersTable.firebaseUid, userId));

    // Log detected weaknesses if overall score < 80
    if (!masteryAchieved) {
      const weaknessesToLog =
        evaluation.detectedWeaknesses.length > 0
          ? evaluation.detectedWeaknesses
          : perQuestionBreakdown
              .filter((b) => b.compositeScore < 80)
              .slice(0, 3)
              .map((b) => ({
                topic: b.category || b.question.slice(0, 60),
                category: session.role,
                description: `Scored ${b.compositeScore}% on "${b.question.slice(0, 80)}"`,
                severity: (b.compositeScore < 50 ? 'high' : 'medium') as 'high' | 'medium',
              }));

      for (const w of weaknessesToLog.slice(0, 3)) {
        const existing = await db
          .select()
          .from(weaknessesTable)
          .where(
            and(
              eq(weaknessesTable.userId, userId),
              eq(weaknessesTable.topic, w.topic),
              eq(weaknessesTable.status, 'active')
            )
          );

        if (existing.length === 0) {
          await db.insert(weaknessesTable).values({
            userId,
            topic: w.topic,
            category: w.category || session.role,
            description: w.description,
            severity: w.severity || 'medium',
            source: 'interview',
            status: 'active',
            remediationTask: `Complete the curated video & micro-assessment for "${w.topic}"`,
            score: overallScore,
          });
        }
      }
    }

    return {
      interviewId,
      answeredCount: answeredQuestions.length,
      totalQuestions: allQuestions.length,
      evaluation,
      perQuestionBreakdown,
    };
  }

  static async getSession(interviewId: string) {
    const session = await db.select().from(interviews).where(eq(interviews.id, interviewId));
    return session[0] || null;
  }

  static async getSessionWithRecords(interviewId: string) {
    const session = await this.getSession(interviewId);
    if (!session) return null;
    const records = await db
      .select()
      .from(interviewRecordsTable)
      .where(eq(interviewRecordsTable.interviewId, interviewId));
    return { session, records };
  }

  static async getUserInterviews(userId: string) {
    const [sessions, records] = await Promise.all([
      db.select().from(interviews).where(eq(interviews.userId, userId)),
      db.select().from(interviewRecordsTable).where(eq(interviewRecordsTable.userId, userId)),
    ]);

    return sessions
      .map((s) => {
        const sessionRecords = records.filter((r) => r.interviewId === s.id);
        const count = sessionRecords.length;
        const avgScore =
          count > 0
            ? Math.round(
                sessionRecords.reduce((acc, r) => acc + r.compositeScore, 0) / count
              )
            : null;
        return {
          ...s,
          recordCount: count,
          averageScore: avgScore,
        };
      })
      .sort((a, b) => {
        const ta = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const tb = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return tb - ta;
      });
  }
}

function clampScore(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, Math.round(value)));
}

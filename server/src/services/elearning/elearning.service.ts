import { and, eq } from 'drizzle-orm';
import { db } from '../../db/index';
import {
  elearningProgressTable,
  quizSubmissionsTable,
  weaknessesTable,
} from '../../db/schema/weaknesses.schema';
import { generateStructuredGeminiJSON } from '../../integrations/gemini.client';
import {
  QUIZ_RESPONSE_SCHEMA,
  SYLLABUS_RESPONSE_SCHEMA,
} from '../evaluation/prompts/rubric.schema';
import { ContentService } from '../content/content.service';
import type { QuizQuestionDTO, SyllabusTopicDTO } from '../../types/evaluation.types';

function buildEightModuleFallback(topic: string): SyllabusTopicDTO[] {
  const stages = [
    {
      title: `01 / Foundations & Core Mental Model of ${topic}`,
      category: 'Fundamentals',
      description: `Core concepts, terminology, and execution lifecycle of ${topic}.`,
      keyConcepts: ['Core Primitives', 'Lifecycle', 'Mental Model'],
    },
    {
      title: `02 / Internal Mechanics & Runtime Behavior`,
      category: 'Internals',
      description: `How ${topic} operates under the hood: memory, scheduling, and state transitions.`,
      keyConcepts: ['Memory Layout', 'Execution Order', 'Runtime Guarantees'],
    },
    {
      title: `03 / Data Modeling & State Management`,
      category: 'Architecture',
      description: `Structuring data flow, invariants, and clean boundaries in ${topic}.`,
      keyConcepts: ['Invariants', 'Immutability', 'State Boundaries'],
    },
    {
      title: `04 / Concurrency, Async Flows & Race Conditions`,
      category: 'Concurrency',
      description: `Handling asynchronous execution, ordering, and preventing race conditions in ${topic}.`,
      keyConcepts: ['Async Safety', 'Ordering', 'Idempotency'],
    },
    {
      title: `05 / Production Design Patterns & Clean Interfaces`,
      category: 'Design Patterns',
      description: `Industry-proven patterns for modular, testable ${topic} implementations.`,
      keyConcepts: ['Modularity', 'Dependency Inversion', 'Extensibility'],
    },
    {
      title: `06 / Performance Tuning, Caching & Latency`,
      category: 'Optimization',
      description: `Profiling bottlenecks, reducing tail latency, and applying caching safely in ${topic}.`,
      keyConcepts: ['Profiling', 'Cache Invalidation', 'Throughput'],
    },
    {
      title: `07 / Security, Validation & Failure Recovery`,
      category: 'Resilience',
      description: `Hardening ${topic} against invalid inputs, partial failures, and cascading errors.`,
      keyConcepts: ['Input Validation', 'Graceful Degradation', 'Retries'],
    },
    {
      title: `08 / Testing, Observability & Production Readiness`,
      category: 'Production',
      description: `Automated testing strategies, structured telemetry, and debugging ${topic} in production.`,
      keyConcepts: ['Integration Tests', 'Observability', 'Root Cause Analysis'],
    },
  ];

  return stages.map((s) => ({
    ...s,
    recommendedPracticeQuestions: [
      `Explain the key trade-offs and failure modes in ${s.title}.`,
    ],
  }));
}

function buildFallbackQuizQuestions(topic: string, count: number): QuizQuestionDTO[] {
  const templates: Array<{
    concept: string;
    question: string;
    correct: string;
    distractors: [string, string, string];
    explanation: string;
  }> = [
    {
      concept: `${topic} Reliability`,
      question: `Which practice is most critical when designing ${topic} for production reliability?`,
      correct: 'Enforcing explicit boundary checks, idempotency, and graceful degradation',
      distractors: [
        'Skipping validation to minimize CPU overhead',
        'Coupling state directly to global mutable singletons',
        'Disabling error logging in production paths',
      ],
      explanation: `Production ${topic} systems rely on explicit boundaries, idempotency, and graceful failure handling.`,
    },
    {
      concept: `${topic} Latency Trade-offs`,
      question: `What is the primary trade-off when optimizing ${topic} for lower tail latency?`,
      correct: 'Balancing caching/memory overhead against consistency and invalidation complexity',
      distractors: [
        'Eliminating all automated tests',
        'Replacing structured logging with synchronous console output',
        'Avoiding asynchronous execution paths entirely',
      ],
      explanation: 'Latency optimizations typically trade memory or staleness complexity for faster execution.',
    },
    {
      concept: `${topic} Concurrency`,
      question: `How do you prevent race conditions when concurrent operations mutate shared ${topic} state?`,
      correct: 'Use atomic operations, optimistic concurrency control, or serialized state transitions',
      distractors: [
        'Add arbitrary sleep timers between calls',
        'Ignore duplicate requests at the UI layer only',
        'Disable error handling on concurrent writes',
      ],
      explanation: 'Atomic transitions and optimistic locking prevent lost updates under concurrency.',
    },
    {
      concept: `${topic} Observability`,
      question: `Which telemetry signal best isolates an intermittent bottleneck in ${topic}?`,
      correct: 'Distributed traces combined with p95/p99 latency histograms and structured logs',
      distractors: [
        'Only counting total daily active users',
        'Checking average CPU once per week',
        'Removing stack traces from error responses',
      ],
      explanation: 'Tail-latency histograms and traces pinpoint where time is spent during spikes.',
    },
    {
      concept: `${topic} Security`,
      question: `What is the safest approach to handling untrusted input in a ${topic} workflow?`,
      correct: 'Validate and sanitize at every trust boundary with least-privilege enforcement',
      distractors: [
        'Rely solely on client-side form validation',
        'Trust all internal payloads without schema checks',
        'Log raw secrets to simplify debugging',
      ],
      explanation: 'Defense in depth requires server-side schema validation and least privilege.',
    },
  ];

  const result: QuizQuestionDTO[] = [];
  for (let i = 0; i < count; i++) {
    const t = templates[i % templates.length]!;
    const variantNum = Math.floor(i / templates.length) + 1;
    const suffix = variantNum > 1 ? ` (Scenario ${variantNum})` : '';
    result.push({
      id: `q${i + 1}`,
      question: `${t.question}${suffix}`,
      options: [t.correct, ...t.distractors],
      correctOptionIndex: 0,
      explanation: t.explanation,
      concept: t.concept,
    });
  }
  return result;
}

export class ELearningService {
  static async generateSyllabus(
    role: string,
    targetLevel: string,
    weaknesses: string[],
    count = 8
  ): Promise<SyllabusTopicDTO[]> {
    const primaryTopic = weaknesses[0] || 'Software Architecture';
    const targetCount = Math.max(7, Math.min(8, count));

    const prompt = `
You are an elite staff software engineering mentor.
Generate a ${targetCount}-module progressive adaptive learning syllabus for a ${targetLevel} ${role} focusing on: ${weaknesses.join(', ') || primaryTopic}.
Order the ${targetCount} modules from Foundations -> Internals -> Architecture -> Concurrency -> Design Patterns -> Optimization -> Security/Resilience -> Testing & Production.
Return strictly ${targetCount} modules matching the JSON schema, each with 3 keyConcepts and 1-2 recommendedPracticeQuestions.
`;

    let modules: SyllabusTopicDTO[] = [];
    try {
      const generated = await generateStructuredGeminiJSON<SyllabusTopicDTO[]>(
        prompt,
        SYLLABUS_RESPONSE_SCHEMA
      );
      if (Array.isArray(generated)) {
        modules = generated.slice(0, targetCount);
      }
    } catch (error) {
      console.warn('Gemini syllabus generation fallback:', error);
    }

    if (modules.length < targetCount) {
      const fallback = buildEightModuleFallback(primaryTopic);
      for (const item of fallback) {
        if (modules.length >= targetCount) break;
        modules.push(item);
      }
    }

    return modules;
  }

  static async buildAdaptiveCurriculum(
    _userId: string,
    topic: string,
    role = 'Software Engineer',
    targetLevel = 'mid'
  ) {
    const [syllabus, videoResult] = await Promise.all([
      this.generateSyllabus(role, targetLevel, [topic], 8),
      ContentService.getVideosForTopic(topic, 8),
    ]);

    return {
      topic,
      syllabus,
      videos: videoResult.videos,
      videoCached: videoResult.cached,
    };
  }

  static async generateQuiz(
    topic: string,
    videoTitle?: string,
    count = 4
  ): Promise<QuizQuestionDTO[]> {
    const targetCount = Math.max(2, Math.min(20, count));
    const contextNote = videoTitle ? ` grounded in "${videoTitle}"` : '';
    const prompt = `
Generate exactly ${targetCount} scenario-based multiple-choice technical verification questions on "${topic}"${contextNote}.
Each question must have:
- "id": string ("q1".."q${targetCount}")
- "question": string
- "options": string[] (4 distinct plausible options)
- "correctOptionIndex": number (0..3)
- "explanation": string
- "concept": string
`;

    let questions: QuizQuestionDTO[] = [];
    try {
      const generated = await generateStructuredGeminiJSON<QuizQuestionDTO[]>(
        prompt,
        QUIZ_RESPONSE_SCHEMA
      );
      if (Array.isArray(generated)) {
        questions = generated.slice(0, targetCount).map((q, idx) => ({
          ...q,
          id: q.id || `q${idx + 1}`,
        }));
      }
    } catch (error) {
      console.warn('Gemini quiz generation fallback:', error);
    }

    if (questions.length < targetCount) {
      const fallback = buildFallbackQuizQuestions(topic, targetCount);
      for (const fq of fallback) {
        if (questions.length >= targetCount) break;
        questions.push({
          ...fq,
          id: `q${questions.length + 1}`,
        });
      }
    }

    return questions;
  }

  static async submitQuiz(params: {
    userId: string;
    topic: string;
    answers: Array<{ questionId: string; selectedOptionIndex: number }>;
    questions: QuizQuestionDTO[];
    weaknessId?: number;
  }) {
    const { userId, topic, answers, questions, weaknessId } = params;
    const answerMap = new Map(answers.map((a) => [a.questionId, a.selectedOptionIndex]));

    let correctCount = 0;
    const breakdown = questions.map((q) => {
      const selected = answerMap.get(q.id) ?? -1;
      const isCorrect = selected === q.correctOptionIndex;
      if (isCorrect) correctCount += 1;
      return {
        questionId: q.id,
        concept: q.concept,
        selectedOptionIndex: selected,
        correctOptionIndex: q.correctOptionIndex,
        isCorrect,
        explanation: q.explanation,
      };
    });

    const total = questions.length || 1;
    const score = Math.round((correctCount / total) * 100);
    const passed = score >= 80;

    await db.insert(quizSubmissionsTable).values({
      userId,
      topic,
      score,
      passed,
      answers,
      feedback: breakdown,
    });

    let resolvedWeaknesses = 0;

    if (passed) {
      if (weaknessId) {
        await db
          .update(weaknessesTable)
          .set({ status: 'resolved', resolvedAt: new Date(), score })
          .where(and(eq(weaknessesTable.id, weaknessId), eq(weaknessesTable.userId, userId)));
        resolvedWeaknesses = 1;
      } else {
        const activeMatching = await db
          .select()
          .from(weaknessesTable)
          .where(
            and(
              eq(weaknessesTable.userId, userId),
              eq(weaknessesTable.topic, topic),
              eq(weaknessesTable.status, 'active')
            )
          );
        if (activeMatching.length > 0) {
          await db
            .update(weaknessesTable)
            .set({ status: 'resolved', resolvedAt: new Date(), score })
            .where(
              and(
                eq(weaknessesTable.userId, userId),
                eq(weaknessesTable.topic, topic),
                eq(weaknessesTable.status, 'active')
              )
            );
          resolvedWeaknesses = activeMatching.length;
        }
      }
    } else {
      const existingActive = await db
        .select()
        .from(weaknessesTable)
        .where(
          and(
            eq(weaknessesTable.userId, userId),
            eq(weaknessesTable.topic, topic),
            eq(weaknessesTable.status, 'active')
          )
        );
      if (existingActive.length === 0) {
        await db.insert(weaknessesTable).values({
          userId,
          topic,
          category: 'E-Learning Remediation',
          description: `Scored ${score}% on ${topic} knowledge check (mastery threshold is 80%).`,
          severity: score < 50 ? 'high' : 'medium',
          source: 'elearning',
          status: 'active',
          remediationTask: `Review the curated ${topic} video and retake the verification quiz.`,
          score,
        });
      }
    }

    return {
      topic,
      score,
      passed,
      correctCount,
      totalQuestions: total,
      resolvedWeaknesses,
      breakdown,
    };
  }

  static async getProgress(userId: string, rawTopic: string) {
    const topic = rawTopic.trim().toLowerCase();
    if (!topic) {
      return {
        unlockedUpToIndex: 0,
        completedModules: [] as number[],
        masterQuizScore: null as number | null,
        masterQuizPassed: false,
      };
    }

    const rows = await db
      .select()
      .from(elearningProgressTable)
      .where(
        and(
          eq(elearningProgressTable.userId, userId),
          eq(elearningProgressTable.topic, topic)
        )
      );

    if (rows.length === 0) {
      return {
        unlockedUpToIndex: 0,
        completedModules: [] as number[],
        masterQuizScore: null as number | null,
        masterQuizPassed: false,
      };
    }

    const row = rows[0]!;
    return {
      unlockedUpToIndex: row.unlockedUpToIndex,
      completedModules: Array.isArray(row.completedModules) ? row.completedModules : [],
      masterQuizScore: row.masterQuizScore,
      masterQuizPassed: row.masterQuizPassed,
    };
  }

  static async saveProgress(params: {
    userId: string;
    topic: string;
    unlockedUpToIndex: number;
    completedModules: number[];
    masterQuizScore?: number | null;
    masterQuizPassed?: boolean;
  }) {
    const topic = params.topic.trim().toLowerCase();
    if (!topic) return null;

    const existing = await db
      .select()
      .from(elearningProgressTable)
      .where(
        and(
          eq(elearningProgressTable.userId, params.userId),
          eq(elearningProgressTable.topic, topic)
        )
      );

    if (existing.length === 0) {
      await db.insert(elearningProgressTable).values({
        userId: params.userId,
        topic,
        unlockedUpToIndex: params.unlockedUpToIndex,
        completedModules: params.completedModules,
        masterQuizScore: params.masterQuizScore ?? null,
        masterQuizPassed: Boolean(params.masterQuizPassed),
      });
    } else {
      await db
        .update(elearningProgressTable)
        .set({
          unlockedUpToIndex: params.unlockedUpToIndex,
          completedModules: params.completedModules,
          ...(params.masterQuizScore !== undefined
            ? { masterQuizScore: params.masterQuizScore }
            : {}),
          ...(params.masterQuizPassed !== undefined
            ? { masterQuizPassed: Boolean(params.masterQuizPassed) }
            : {}),
          updatedAt: new Date(),
        })
        .where(eq(elearningProgressTable.id, existing[0]!.id));
    }

    return this.getProgress(params.userId, topic);
  }
}

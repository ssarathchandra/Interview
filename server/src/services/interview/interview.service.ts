import { db } from '../../db/index.js';
import { interviews, InterviewSelect } from '../../db/schema/interviews.schema.js';
import { generateGeminiContent } from '../../integrations/gemini.client.js';
import { transcribeAudioBuffer } from '../../integrations/deepgram.client.js';
import { eq } from 'drizzle-orm';
import { CreateInterviewDTO, QuestionDTO } from '../../types/interview.types.js';

export class InterviewService {
  static async createSession(userId: string, dto: CreateInterviewDTO): Promise<InterviewSelect> {
    const { title, role, experienceLevel, numberOfQuestions = 5 } = dto;

    const prompt = `
Generate ${numberOfQuestions} technical interview questions for a ${experienceLevel} ${role}.
Output MUST be a valid JSON array of objects with fields:
- "id": string (unique slug like "q1")
- "question": string
- "category": string
- "expectedKeyPoints": string[]
`;

    let questionsList: QuestionDTO[] = [];

    try {
      const responseText = await generateGeminiContent(prompt);
      const jsonMatch = responseText.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        questionsList = JSON.parse(jsonMatch[0]);
      } else {
        questionsList = JSON.parse(responseText);
      }
    } catch {
      questionsList = [
        {
          id: 'q1',
          question: `How do you design scalable REST APIs for ${role}?`,
          category: 'System Design',
          expectedKeyPoints: ['Stateless authentication', 'Rate limiting', 'Caching strategy', 'Versioning'],
        },
        {
          id: 'q2',
          question: 'Describe how you troubleshoot production performance issues.',
          category: 'Debugging',
          expectedKeyPoints: ['Log analysis', 'APM monitoring', 'CPU & Memory profiles', 'Root cause analysis'],
        },
      ];
    }

    const interviewId = globalThis.crypto.randomUUID();
    const newInterview = {
      id: interviewId,
      userId,
      title,
      role,
      experienceLevel,
      status: 'in_progress',
      questions: questionsList,
    };

    await db.insert(interviews).values(newInterview);
    return (await db.select().from(interviews).where(eq(interviews.id, interviewId)))[0]!;
  }

  static async processAudioAnswer(interviewId: string, questionId: string, audioBuffer: Buffer, mimetype: string) {
    const session = (await db.select().from(interviews).where(eq(interviews.id, interviewId)))[0];
    if (!session) {
      throw new Error('Interview session not found');
    }

    const transcriptText = await transcribeAudioBuffer(audioBuffer, mimetype);

    const updatedQuestions = (session.questions || []).map((q) => {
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

  static async getSession(interviewId: string) {
    const session = await db.select().from(interviews).where(eq(interviews.id, interviewId));
    return session[0] || null;
  }

  static async getUserInterviews(userId: string) {
    return await db.select().from(interviews).where(eq(interviews.userId, userId));
  }
}

import { Request, Response } from 'express';
import { InterviewService } from './interview.service';

export const startInterview = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = res.locals.user?.uid;
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const { title, role, experienceLevel, numberOfQuestions, description, resumeText } = req.body || {};
    if (!role || !experienceLevel) {
      res.status(400).json({ error: 'role and experienceLevel are required' });
      return;
    }

    const resumeFile = req.file
      ? {
          buffer: req.file.buffer,
          mimetype: req.file.mimetype,
          originalname: req.file.originalname,
        }
      : undefined;

    const session = await InterviewService.createSession(
      userId,
      {
        title: title || `${role} Mock Interview`,
        role,
        experienceLevel,
        numberOfQuestions: numberOfQuestions ? Number(numberOfQuestions) : 12,
        description: description ? String(description) : undefined,
        resumeText: resumeText ? String(resumeText) : undefined,
      },
      resumeFile
    );

    res.status(201).json({ data: session });
  } catch (error) {
    console.error('Interview startInterview error:', error);
    res.status(500).json({ error: 'Failed to start interview session' });
  }
};

export const submitAudioAnswer = async (req: Request, res: Response): Promise<void> => {
  try {
    const { interviewId, questionId } = req.body || {};
    const file = req.file;

    if (!file) {
      res.status(400).json({ error: 'Audio file is required' });
      return;
    }
    if (!interviewId || !questionId) {
      res.status(400).json({ error: 'interviewId and questionId are required' });
      return;
    }

    const data = await InterviewService.processAudioAnswer(
      String(interviewId),
      String(questionId),
      file.buffer,
      file.mimetype || 'audio/webm'
    );

    res.status(200).json({ data });
  } catch (error) {
    console.error('Interview submitAudioAnswer error:', error);
    res.status(500).json({ error: 'Failed to transcribe audio answer' });
  }
};

export const submitTextAnswer = async (req: Request, res: Response): Promise<void> => {
  try {
    const { interviewId, questionId, answerText } = req.body || {};
    if (!interviewId || !questionId || !answerText) {
      res.status(400).json({ error: 'interviewId, questionId, and answerText are required' });
      return;
    }

    const data = await InterviewService.saveTextAnswer(
      String(interviewId),
      String(questionId),
      String(answerText)
    );
    res.status(200).json({ data });
  } catch (error) {
    console.error('Interview submitTextAnswer error:', error);
    res.status(500).json({ error: 'Failed to save text answer' });
  }
};

export const respondInterview = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = res.locals.user?.uid;
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const { interviewId, questionId, answerText } = req.body || {};
    if (!interviewId || !questionId) {
      res.status(400).json({ error: 'interviewId and questionId are required' });
      return;
    }

    const data = await InterviewService.respondAndEvaluate({
      userId,
      interviewId: String(interviewId),
      questionId: String(questionId),
      audioBuffer: req.file?.buffer,
      mimetype: req.file?.mimetype,
      answerText: answerText ? String(answerText) : undefined,
    });

    res.status(200).json({ data });
  } catch (error) {
    console.error('Interview respondInterview error:', error);
    res.status(500).json({ error: 'Failed to process interview response' });
  }
};

export const completeInterview = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = res.locals.user?.uid;
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const { interviewId } = req.body || {};
    if (!interviewId) {
      res.status(400).json({ error: 'interviewId is required' });
      return;
    }

    const data = await InterviewService.completeAndEvaluateSession(userId, String(interviewId));
    res.status(200).json({ data });
  } catch (error) {
    console.error('Interview completeInterview error:', error);
    res.status(500).json({ error: 'Failed to evaluate completed interview session' });
  }
};

export const getInterviewSession = async (req: Request, res: Response): Promise<void> => {
  try {
    const data = await InterviewService.getSessionWithRecords(String(req.params.id));
    if (!data) {
      res.status(404).json({ error: 'Interview session not found' });
      return;
    }
    res.status(200).json({ data });
  } catch (error) {
    console.error('Interview getInterviewSession error:', error);
    res.status(500).json({ error: 'Failed to fetch interview session' });
  }
};

export const listUserInterviews = async (_req: Request, res: Response): Promise<void> => {
  try {
    const userId = res.locals.user?.uid;
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    const sessions = await InterviewService.getUserInterviews(userId);
    res.status(200).json({ data: sessions });
  } catch (error) {
    console.error('Interview listUserInterviews error:', error);
    res.status(500).json({ error: 'Failed to list interviews' });
  }
};

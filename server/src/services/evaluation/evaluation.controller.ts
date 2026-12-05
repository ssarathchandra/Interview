import { Request, Response } from 'express';
import { EvaluationService } from './evaluation.service';

export const evaluateAnswer = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = res.locals.user?.uid;
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const {
      question,
      candidateAnswerText,
      role,
      experienceLevel,
      expectedKeyPoints,
      source,
      interviewId,
      questionId,
      weaknessId,
    } = req.body || {};

    if (!question || !candidateAnswerText) {
      res.status(400).json({ error: 'question and candidateAnswerText are required' });
      return;
    }

    const data = await EvaluationService.evaluateAnswer({
      userId,
      question,
      candidateAnswerText,
      role,
      experienceLevel,
      expectedKeyPoints,
      source: source === 'elearning' ? 'elearning' : 'interview',
      interviewId,
      questionId,
      weaknessId: weaknessId ? Number(weaknessId) : undefined,
    });

    res.status(200).json({ data });
  } catch (error) {
    console.error('Evaluation evaluateAnswer error:', error);
    res.status(500).json({ error: 'Failed to evaluate answer' });
  }
};

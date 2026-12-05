import { Request, Response } from 'express';
import { ELearningService } from './elearning.service';
import { ContentService } from '../content/content.service';

export const generateSyllabus = async (req: Request, res: Response): Promise<void> => {
  try {
    const { role = 'Software Engineer', targetLevel = 'mid', weaknesses = [] } = req.body || {};
    const topics = Array.isArray(weaknesses) ? weaknesses : [String(weaknesses)];
    const data = await ELearningService.generateSyllabus(role, targetLevel, topics);
    res.status(200).json({ data });
  } catch (error) {
    console.error('ELearning generateSyllabus error:', error);
    res.status(500).json({ error: 'Failed to generate adaptive syllabus' });
  }
};

export const getCurriculum = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = res.locals.user?.uid || 'dev-user-123';
    const topic = String(req.query.topic || '').trim();
    const role = String(req.query.role || 'Software Engineer');
    const targetLevel = String(req.query.level || 'mid');

    if (!topic) {
      res.status(400).json({ error: 'Query parameter "topic" is required' });
      return;
    }

    const data = await ELearningService.buildAdaptiveCurriculum(userId, topic);
    res.status(200).json({ data: { ...data, role, targetLevel } });
  } catch (error) {
    console.error('ELearning getCurriculum error:', error);
    res.status(500).json({ error: 'Failed to build adaptive curriculum' });
  }
};

export const getQuiz = async (req: Request, res: Response): Promise<void> => {
  try {
    const topic = String(req.query.topic || '').trim();
    const count = req.query.count ? Number(req.query.count) : 4;
    if (!topic) {
      res.status(400).json({ error: 'Query parameter "topic" is required' });
      return;
    }

    const videoRes = await ContentService.getVideosForTopic(topic, 1);
    const topTitle = videoRes.videos[0]?.title;
    const questions = await ELearningService.generateQuiz(topic, topTitle, count);

    res.status(200).json({
      data: {
        topic,
        questions,
      },
    });
  } catch (error) {
    console.error('ELearning getQuiz error:', error);
    res.status(500).json({ error: 'Failed to generate verification quiz' });
  }
};

export const submitQuiz = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = res.locals.user?.uid;
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const { topic, answers, questions, weaknessId } = req.body || {};
    if (!topic || !Array.isArray(answers) || !Array.isArray(questions)) {
      res.status(400).json({ error: 'topic, answers[], and questions[] are required' });
      return;
    }

    const result = await ELearningService.submitQuiz({
      userId,
      topic,
      answers,
      questions,
      weaknessId: weaknessId ? Number(weaknessId) : undefined,
    });

    res.status(200).json({ data: result });
  } catch (error) {
    console.error('ELearning submitQuiz error:', error);
    res.status(500).json({ error: 'Failed to grade verification quiz' });
  }
};

export const getProgress = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = res.locals.user?.uid;
    const topic = String(req.query.topic || '').trim();
    if (!userId || !topic) {
      res.status(400).json({ error: 'topic is required' });
      return;
    }

    const data = await ELearningService.getProgress(userId, topic);
    res.status(200).json({ data });
  } catch (error) {
    console.error('ELearning getProgress error:', error);
    res.status(500).json({ error: 'Failed to fetch e-learning progress' });
  }
};

export const saveProgress = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = res.locals.user?.uid;
    const {
      topic,
      unlockedUpToIndex = 0,
      completedModules = [],
      masterQuizScore,
      masterQuizPassed,
    } = req.body || {};
    if (!userId || !topic) {
      res.status(400).json({ error: 'topic is required' });
      return;
    }

    const data = await ELearningService.saveProgress({
      userId,
      topic: String(topic),
      unlockedUpToIndex: Number(unlockedUpToIndex),
      completedModules: Array.isArray(completedModules) ? completedModules : [],
      masterQuizScore: masterQuizScore !== undefined ? Number(masterQuizScore) : undefined,
      masterQuizPassed,
    });
    res.status(200).json({ data });
  } catch (error) {
    console.error('ELearning saveProgress error:', error);
    res.status(500).json({ error: 'Failed to save e-learning progress' });
  }
};

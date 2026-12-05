import { Router } from 'express';
import { verifyToken } from '../../middleware/auth.middleware';
import {
  generateSyllabus,
  getCurriculum,
  getProgress,
  getQuiz,
  saveProgress,
  submitQuiz,
} from './elearning.controller';

const router = Router();

router.post('/syllabus', verifyToken, generateSyllabus);
router.get('/curriculum', verifyToken, getCurriculum);
router.get('/quiz', verifyToken, getQuiz);
router.post('/quiz/submit', verifyToken, submitQuiz);
router.get('/progress', verifyToken, getProgress);
router.put('/progress', verifyToken, saveProgress);

export default router;

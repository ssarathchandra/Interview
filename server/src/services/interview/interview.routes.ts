import { Router } from 'express';
import { verifyToken } from '../../middleware/auth.middleware';
import { audioUpload } from '../../middleware/upload.middleware';
import {
  completeInterview,
  getInterviewSession,
  listUserInterviews,
  respondInterview,
  startInterview,
  submitAudioAnswer,
  submitTextAnswer,
} from './interview.controller';

const router = Router();

router.post('/start', verifyToken, audioUpload.single('resume'), startInterview);
router.post('/answer-audio', verifyToken, audioUpload.single('audio'), submitAudioAnswer);
router.post('/answer-text', verifyToken, submitTextAnswer);
router.post('/respond', verifyToken, audioUpload.single('audio'), respondInterview);
router.post('/complete', verifyToken, completeInterview);
router.get('/', verifyToken, listUserInterviews);
router.get('/:id', verifyToken, getInterviewSession);

export default router;

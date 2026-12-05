import { Router } from 'express';
import { verifyToken } from '../../middleware/auth.middleware';
import { evaluateAnswer } from './evaluation.controller';

const router = Router();

router.post('/answer', verifyToken, evaluateAnswer);

export default router;

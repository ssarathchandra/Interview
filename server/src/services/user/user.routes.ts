
import { Router } from 'express';
import { verifyToken } from '../../middleware/auth.middleware';
import { syncUser } from './user.controller';

const router = Router();

// POST /api/users/sync
// Protected by verifyToken middleware
router.post('/sync', verifyToken, syncUser);

export default router;
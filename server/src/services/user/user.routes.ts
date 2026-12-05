import { Router } from 'express';
import { verifyToken } from '../../middleware/auth.middleware';
import {
  deleteWeakness,
  getDashboard,
  getSettings,
  resetHistory,
  resolveWeakness,
  syncUser,
  updateSettings,
} from './user.controller';

const router = Router();

router.post('/sync', verifyToken, syncUser);
router.get('/dashboard', verifyToken, getDashboard);
router.get('/settings', verifyToken, getSettings);
router.put('/settings', verifyToken, updateSettings);
router.delete('/history', verifyToken, resetHistory);
router.patch('/weaknesses/:id/resolve', verifyToken, resolveWeakness);
router.delete('/weaknesses/:id', verifyToken, deleteWeakness);

export default router;

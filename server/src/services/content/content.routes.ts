import { Router } from 'express';
import { verifyToken } from '../../middleware/auth.middleware';
import { getVideos } from './content.controller';

const router = Router();

router.get('/videos', verifyToken, getVideos);

export default router;

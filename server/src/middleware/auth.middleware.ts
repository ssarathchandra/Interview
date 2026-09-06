import { Request, Response, NextFunction } from 'express';
import { auth } from '../config/firebase';

export const verifyToken = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  const token = req.headers.authorization?.split('Bearer ')[1];

  if (!token) {
    res.status(401).json({ error: 'Unauthorized: No token provided' });
    return;
  }

  // Support local development mock token
  if (token === 'dev_mock_token' && process.env.NODE_ENV === 'development') {
    res.locals.user = {
      uid: 'dev-user-123',
      email: 'dev@prepmind.ai',
    };
    return next();
  }

  try {
    const decodedToken = await auth.verifyIdToken(token);
    res.locals.user = decodedToken;
    next();
  } catch (error: any) {
    console.warn("Firebase ID Token verification error:", error.message || error);
    res.status(403).json({ error: 'Unauthorized: Invalid token' });
  }
};
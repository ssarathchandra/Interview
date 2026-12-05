import { Request, Response } from 'express';
import { UserService } from './user.service';

export const syncUser = async (req: Request, res: Response): Promise<void> => {
  const { uid, email } = res.locals.user || {};
  if (!uid) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  try {
    const dashboard = await UserService.syncAndGetDashboard(uid, email || '');
    res.status(200).json({
      message: 'User synced',
      user: dashboard.user,
      data: {
        ...dashboard.user,
        scores: dashboard.scores,
      },
    });
  } catch (error) {
    console.error('Database sync error:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
};

export const getDashboard = async (_req: Request, res: Response): Promise<void> => {
  const { uid, email } = res.locals.user || {};
  if (!uid) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  try {
    const data = await UserService.syncAndGetDashboard(uid, email || '');
    res.status(200).json({ data });
  } catch (error) {
    console.error('Dashboard fetch error:', error);
    res.status(500).json({ error: 'Failed to load dashboard telemetry' });
  }
};

export const resolveWeakness = async (req: Request, res: Response): Promise<void> => {
  const { uid } = res.locals.user || {};
  const weaknessId = Number(req.params.id);
  if (!uid || !weaknessId) {
    res.status(400).json({ error: 'Valid weakness ID is required' });
    return;
  }

  try {
    await UserService.resolveWeakness(uid, weaknessId);
    res.status(200).json({ message: 'Weakness resolved' });
  } catch (error) {
    console.error('Resolve weakness error:', error);
    res.status(500).json({ error: 'Failed to resolve weakness' });
  }
};

export const deleteWeakness = async (req: Request, res: Response): Promise<void> => {
  const { uid } = res.locals.user || {};
  const weaknessId = Number(req.params.id);
  if (!uid || !weaknessId) {
    res.status(400).json({ error: 'Valid weakness ID is required' });
    return;
  }

  try {
    await UserService.deleteWeakness(uid, weaknessId);
    res.status(200).json({ message: 'Weakness deleted' });
  } catch (error) {
    console.error('Delete weakness error:', error);
    res.status(500).json({ error: 'Failed to delete weakness' });
  }
};

export const getSettings = async (_req: Request, res: Response): Promise<void> => {
  const { uid, email } = res.locals.user || {};
  if (!uid) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  try {
    const data = await UserService.getSettings(uid, email || '');
    res.status(200).json({ data });
  } catch (error) {
    console.error('Get settings error:', error);
    res.status(500).json({ error: 'Failed to fetch settings' });
  }
};

export const updateSettings = async (req: Request, res: Response): Promise<void> => {
  const { uid } = res.locals.user || {};
  if (!uid) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  try {
    const data = await UserService.updateSettings(uid, req.body || {});
    res.status(200).json({ data, message: 'Settings updated' });
  } catch (error) {
    console.error('Update settings error:', error);
    res.status(500).json({ error: 'Failed to update settings' });
  }
};

export const resetHistory = async (_req: Request, res: Response): Promise<void> => {
  const { uid } = res.locals.user || {};
  if (!uid) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  try {
    await UserService.resetPracticeHistory(uid);
    res.status(200).json({ message: 'Practice history reset' });
  } catch (error) {
    console.error('Reset history error:', error);
    res.status(500).json({ error: 'Failed to reset practice history' });
  }
};

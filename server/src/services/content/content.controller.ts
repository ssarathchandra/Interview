import { Request, Response } from 'express';
import { ContentService } from './content.service';

export const getVideos = async (req: Request, res: Response): Promise<void> => {
  try {
    const query = String(req.query.q || req.query.topic || '').trim();
    const count = req.query.count ? Number(req.query.count) : 8;
    const language = String(req.query.lang || req.query.language || 'en').trim();
    if (!query) {
      res.status(400).json({ error: 'Query parameter "q" is required' });
      return;
    }

    const result = await ContentService.getVideosForTopic(query, count, language);
    res.status(200).json({
      data: result.videos,
      cached: result.cached,
      language: result.language,
    });
  } catch (error) {
    console.error('Content getVideos error:', error);
    res.status(500).json({ error: 'Failed to retrieve educational videos' });
  }
};

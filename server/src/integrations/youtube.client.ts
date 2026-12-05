import { google } from 'googleapis';
import process from 'node:process';

export interface YouTubeVideoItem {
  videoId: string;
  title: string;
  description: string;
  channelTitle: string;
  thumbnailUrl: string;
  publishedAt: string;
}

export async function searchYouTubeVideos(
  query: string,
  maxResults = 3
): Promise<YouTubeVideoItem[]> {
  const apiKey = process.env.YOUTUBE_API_KEY;
  if (!apiKey) {
    throw new Error('YOUTUBE_API_KEY is not configured');
  }

  const youtube = google.youtube({
    version: 'v3',
    auth: apiKey,
  });

  const response = await youtube.search.list({
    part: ['snippet'],
    q: `${query} software engineering tutorial`,
    type: ['video'],
    videoDuration: 'medium',
    relevanceLanguage: 'en',
    safeSearch: 'strict',
    maxResults,
  });

  const items = response.data.items || [];
  return items
    .filter((item) => Boolean(item.id?.videoId))
    .map((item) => ({
      videoId: item.id!.videoId!,
      title: item.snippet?.title || query,
      description: item.snippet?.description || '',
      channelTitle: item.snippet?.channelTitle || 'YouTube',
      thumbnailUrl:
        item.snippet?.thumbnails?.high?.url ||
        item.snippet?.thumbnails?.default?.url ||
        '',
      publishedAt: item.snippet?.publishedAt || '',
    }));
}

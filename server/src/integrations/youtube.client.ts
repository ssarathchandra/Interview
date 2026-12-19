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

const LANGUAGE_LABELS: Record<string, string> = {
  en: 'English',
  hi: 'Hindi',
  te: 'Telugu',
  ta: 'Tamil',
  kn: 'Kannada',
  ml: 'Malayalam',
  es: 'Spanish',
  fr: 'French',
  de: 'German',
  ja: 'Japanese',
  ko: 'Korean',
  pt: 'Portuguese',
};

export function normalizeVideoLanguage(lang?: string): string {
  const code = (lang || 'en').trim().toLowerCase();
  return LANGUAGE_LABELS[code] ? code : 'en';
}

export async function searchYouTubeVideos(
  query: string,
  maxResults = 3,
  language = 'en'
): Promise<YouTubeVideoItem[]> {
  const apiKey = process.env.YOUTUBE_API_KEY;
  if (!apiKey) {
    throw new Error('YOUTUBE_API_KEY is not configured');
  }

  const langCode = normalizeVideoLanguage(language);
  const langName = LANGUAGE_LABELS[langCode] || 'English';
  const searchQuery =
    langCode === 'en'
      ? `${query} software engineering tutorial`
      : `${query} tutorial in ${langName}`;

  const youtube = google.youtube({
    version: 'v3',
    auth: apiKey,
  });

  const response = await youtube.search.list({
    part: ['snippet'],
    q: searchQuery,
    type: ['video'],
    videoDuration: 'medium',
    relevanceLanguage: langCode,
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

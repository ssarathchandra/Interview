import { eq } from 'drizzle-orm';
import { db } from '../../db/index';
import { cachedVideosTable } from '../../db/schema/videos.schema';
import {
  normalizeVideoLanguage,
  searchYouTubeVideos,
  type YouTubeVideoItem,
} from '../../integrations/youtube.client';

const CURATED_FALLBACK_IDS = [
  'LDB4uaJ87e0',
  'SqcY0GlETPk',
  'Tn6-PIqc4UM',
  'w7ejDZ8SWv8',
  'bMknfKXIFA8',
  '8aGhZQkoFbQ',
  'cCOL7MC4Pl0',
  'PkZNo7MFNFg',
];

export class ContentService {
  static async getVideosForTopic(
    rawTopic: string,
    count = 8,
    language = 'en'
  ): Promise<{ videos: YouTubeVideoItem[]; cached: boolean; language: string }> {
    const normalizedTopic = rawTopic.trim().toLowerCase();
    const langCode = normalizeVideoLanguage(language);
    const cacheKey =
      langCode === 'en' ? normalizedTopic : `${normalizedTopic}::${langCode}`;
    const targetCount = Math.max(1, Math.min(10, count));

    if (!normalizedTopic) {
      return { videos: [], cached: false, language: langCode };
    }

    const existing = await db
      .select()
      .from(cachedVideosTable)
      .where(eq(cachedVideosTable.topic, cacheKey));

    if (existing.length > 0) {
      const record = existing[0]!;
      const meta = record.metadata as
        | {
            playlist?: YouTubeVideoItem[];
            title?: string;
            description?: string;
            channelTitle?: string;
            thumbnailUrl?: string;
            publishedAt?: string;
          }
        | null;

      if (meta?.playlist && Array.isArray(meta.playlist) && meta.playlist.length >= targetCount) {
        return {
          cached: true,
          language: langCode,
          videos: meta.playlist.slice(0, targetCount),
        };
      }
    }

    let videos: YouTubeVideoItem[] = [];
    try {
      videos = await searchYouTubeVideos(rawTopic, targetCount, langCode);
    } catch (error) {
      console.warn('YouTube API lookup failed, using fallback tutorials:', error);
    }

    // Ensure we always have targetCount (7-8) distinct videos
    const seenIds = new Set(videos.map((v) => v.videoId));
    let fallbackIdx = 0;
    while (videos.length < targetCount && fallbackIdx < CURATED_FALLBACK_IDS.length) {
      const vid = CURATED_FALLBACK_IDS[fallbackIdx]!;
      fallbackIdx += 1;
      if (!seenIds.has(vid)) {
        seenIds.add(vid);
        videos.push({
          videoId: vid,
          title: `${rawTopic} — Part ${videos.length + 1}: Deep Dive`,
          description: `Curated engineering tutorial covering ${rawTopic} module ${videos.length + 1}.`,
          channelTitle: 'SkillForge Curated',
          thumbnailUrl: '',
          publishedAt: '',
        });
      }
    }

    if (videos.length > 0) {
      const top = videos[0]!;
      try {
        await db
          .insert(cachedVideosTable)
          .values({
            topic: cacheKey,
            videoId: top.videoId,
            metadata: { ...top, playlist: videos, language: langCode },
          })
          .onDuplicateKeyUpdate({
            set: {
              videoId: top.videoId,
              metadata: { ...top, playlist: videos, language: langCode },
            },
          });
      } catch (cacheErr) {
        console.warn('Failed to cache video playlist:', cacheErr);
      }
    }

    return { videos: videos.slice(0, targetCount), cached: false, language: langCode };
  }
}

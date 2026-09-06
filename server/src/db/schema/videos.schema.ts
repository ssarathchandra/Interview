
import { int, mysqlTable, varchar, timestamp, json } from 'drizzle-orm/mysql-core';

export const cachedVideosTable = mysqlTable('cached_videos', {
    id: int('id').primaryKey().autoincrement(),
    topic: varchar('topic', { length: 255 }).notNull().unique(),
    videoId: varchar('video_id', { length: 50 }).notNull(),
    metadata: json('metadata'),
    createdAt: timestamp('created_at').defaultNow(),
});
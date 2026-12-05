import { boolean, int, mysqlTable, text, timestamp, varchar } from 'drizzle-orm/mysql-core';

export const usersTable = mysqlTable('users', {
    id: int('id').primaryKey().autoincrement(),
    firebaseUid: varchar('firebase_uid', { length: 128 }).notNull().unique(),
    email: varchar('email', { length: 255 }).notNull(),
    displayName: varchar('display_name', { length: 128 }),
    performanceScore: int('performance_score').default(0),
    targetRole: varchar('target_role', { length: 128 }).notNull().default('Frontend Engineer'),
    targetLevel: varchar('target_level', { length: 32 }).notNull().default('mid'),
    defaultQuestionCount: int('default_question_count').notNull().default(12),
    ttsAutoRead: boolean('tts_auto_read').notNull().default(true),
    ttsRate: varchar('tts_rate', { length: 16 }).notNull().default('1.0'),
    savedResumeText: text('saved_resume_text'),
    createdAt: timestamp('created_at').defaultNow(),
});

import { json, mysqlTable, text, timestamp, varchar } from 'drizzle-orm/mysql-core';
import type { QuestionDTO } from '../../types/interview.types.js';

export const interviews = mysqlTable('interviews', {
  id: varchar('id', { length: 36 }).primaryKey(),
  userId: varchar('user_id', { length: 128 }).notNull(),
  title: varchar('title', { length: 255 }).notNull(),
  role: varchar('role', { length: 128 }).notNull(),
  experienceLevel: varchar('experience_level', { length: 64 }).notNull(),
  description: text('description'),
  status: varchar('status', { length: 32 }).notNull().default('in_progress'),
  questions: json('questions').$type<QuestionDTO[]>(),
  createdAt: timestamp('created_at').defaultNow(),
});

export type InterviewSelect = typeof interviews.$inferSelect;

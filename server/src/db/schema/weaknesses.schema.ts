import { boolean, int, json, mysqlTable, text, timestamp, varchar } from 'drizzle-orm/mysql-core';

export const weaknessesTable = mysqlTable('weaknesses', {
  id: int('id').primaryKey().autoincrement(),
  userId: varchar('user_id', { length: 128 }).notNull(),
  topic: varchar('topic', { length: 255 }).notNull(),
  category: varchar('category', { length: 128 }).notNull().default('General'),
  description: text('description'),
  severity: varchar('severity', { length: 32 }).notNull().default('medium'),
  source: varchar('source', { length: 32 }).notNull().default('interview'),
  status: varchar('status', { length: 32 }).notNull().default('active'),
  remediationTask: text('remediation_task'),
  score: int('score').default(0),
  createdAt: timestamp('created_at').defaultNow(),
  resolvedAt: timestamp('resolved_at'),
});

export const quizSubmissionsTable = mysqlTable('quiz_submissions', {
  id: int('id').primaryKey().autoincrement(),
  userId: varchar('user_id', { length: 128 }).notNull(),
  topic: varchar('topic', { length: 255 }).notNull(),
  score: int('score').notNull(),
  passed: boolean('passed').notNull().default(false),
  answers: json('answers'),
  feedback: json('feedback'),
  createdAt: timestamp('created_at').defaultNow(),
});

export const interviewRecordsTable = mysqlTable('interview_records', {
  id: int('id').primaryKey().autoincrement(),
  interviewId: varchar('interview_id', { length: 36 }).notNull(),
  userId: varchar('user_id', { length: 128 }).notNull(),
  questionId: varchar('question_id', { length: 64 }).notNull(),
  questionText: text('question_text').notNull(),
  transcript: text('transcript'),
  technicalScore: int('technical_score').notNull().default(0),
  completenessScore: int('completeness_score').notNull().default(0),
  communicationScore: int('communication_score').notNull().default(0),
  compositeScore: int('composite_score').notNull().default(0),
  feedback: json('feedback'),
  createdAt: timestamp('created_at').defaultNow(),
});

export const elearningProgressTable = mysqlTable('elearning_progress', {
  id: int('id').primaryKey().autoincrement(),
  userId: varchar('user_id', { length: 128 }).notNull(),
  topic: varchar('topic', { length: 255 }).notNull(),
  unlockedUpToIndex: int('unlocked_up_to_index').notNull().default(0),
  completedModules: json('completed_modules').$type<number[]>(),
  masterQuizScore: int('master_quiz_score'),
  masterQuizPassed: boolean('master_quiz_passed').notNull().default(false),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export type WeaknessSelect = typeof weaknessesTable.$inferSelect;
export type QuizSubmissionSelect = typeof quizSubmissionsTable.$inferSelect;
export type InterviewRecordSelect = typeof interviewRecordsTable.$inferSelect;
export type ElearningProgressSelect = typeof elearningProgressTable.$inferSelect;

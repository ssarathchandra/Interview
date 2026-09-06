import { int, mysqlTable, varchar, timestamp } from 'drizzle-orm/mysql-core';

export const usersTable = mysqlTable('users', {
    id: int('id').primaryKey().autoincrement(),
    firebaseUid: varchar('firebase_uid', { length: 128 }).notNull().unique(),
    email: varchar('email', { length: 255 }).notNull(),
    performanceScore: int('performance_score').default(0),
    createdAt: timestamp('created_at').defaultNow(),
});
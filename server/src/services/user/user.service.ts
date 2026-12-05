import { and, desc, eq } from 'drizzle-orm';
import { db } from '../../db/index';
import { usersTable } from '../../db/schema/users.schema';
import { interviews } from '../../db/schema/interviews.schema';
import {
  interviewRecordsTable,
  quizSubmissionsTable,
  weaknessesTable,
} from '../../db/schema/weaknesses.schema';

export class UserService {
  static async syncAndGetDashboard(firebaseUid: string, email: string) {
    let existingUser = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.firebaseUid, firebaseUid));

    if (existingUser.length === 0) {
      await db.insert(usersTable).values({
        firebaseUid,
        email: email || '',
      });
      existingUser = await db
        .select()
        .from(usersTable)
        .where(eq(usersTable.firebaseUid, firebaseUid));
    }

    const user = existingUser[0]!;

    const [userInterviews, userRecords, allWeaknesses] = await Promise.all([
      db.select().from(interviews).where(eq(interviews.userId, firebaseUid)),
      db
        .select()
        .from(interviewRecordsTable)
        .where(eq(interviewRecordsTable.userId, firebaseUid))
        .orderBy(desc(interviewRecordsTable.createdAt)),
      db
        .select()
        .from(weaknessesTable)
        .where(eq(weaknessesTable.userId, firebaseUid))
        .orderBy(desc(weaknessesTable.createdAt)),
    ]);

    const recordCount = userRecords.length;
    const avgOverall =
      recordCount > 0
        ? Math.round(
            userRecords.reduce((acc, r) => acc + r.compositeScore, 0) / recordCount
          )
        : user.performanceScore || 0;
    const avgTech =
      recordCount > 0
        ? Math.round(
            userRecords.reduce((acc, r) => acc + r.technicalScore, 0) / recordCount
          )
        : 0;
    const avgComm =
      recordCount > 0
        ? Math.round(
            userRecords.reduce((acc, r) => acc + r.communicationScore, 0) / recordCount
          )
        : 0;
    const avgCompleteness =
      recordCount > 0
        ? Math.round(
            userRecords.reduce((acc, r) => acc + r.completenessScore, 0) / recordCount
          )
        : 0;

    const activeWeaknesses = allWeaknesses.filter((w) => w.status === 'active');
    const resolvedWeaknesses = allWeaknesses.filter((w) => w.status === 'resolved');

    // Compute per-interview score trend (chronological)
    const scoreTrend = userInterviews
      .map((session) => {
        const recs = userRecords.filter((r) => r.interviewId === session.id);
        if (recs.length === 0) return null;
        const avg = Math.round(
          recs.reduce((acc, r) => acc + r.compositeScore, 0) / recs.length
        );
        return {
          id: session.id,
          label: session.role.split(' ')[0] || 'Mock',
          score: avg,
          createdAt: session.createdAt,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null)
      .slice(-8);

    return {
      user,
      scores: {
        overallScore: avgOverall,
        technicalScore: avgTech,
        communicationScore: avgComm,
        problemSolvingScore: avgCompleteness,
        interviewsCompleted: userInterviews.length,
      },
      weaknesses: {
        active: activeWeaknesses,
        resolved: resolvedWeaknesses,
        totalCount: allWeaknesses.length,
        resolvedCount: resolvedWeaknesses.length,
      },
      scoreTrend,
    };
  }

  static async resolveWeakness(firebaseUid: string, weaknessId: number) {
    await db
      .update(weaknessesTable)
      .set({ status: 'resolved', resolvedAt: new Date() })
      .where(
        and(
          eq(weaknessesTable.id, weaknessId),
          eq(weaknessesTable.userId, firebaseUid)
        )
      );
  }

  static async deleteWeakness(firebaseUid: string, weaknessId: number) {
    await db
      .delete(weaknessesTable)
      .where(
        and(
          eq(weaknessesTable.id, weaknessId),
          eq(weaknessesTable.userId, firebaseUid)
        )
      );
  }

  static async getSettings(firebaseUid: string, email = '') {
    let rows = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.firebaseUid, firebaseUid));

    if (rows.length === 0) {
      await db.insert(usersTable).values({
        firebaseUid,
        email,
      });
      rows = await db
        .select()
        .from(usersTable)
        .where(eq(usersTable.firebaseUid, firebaseUid));
    }

    const u = rows[0]!;
    return {
      email: u.email,
      displayName: u.displayName || '',
      targetRole: u.targetRole,
      targetLevel: u.targetLevel,
      defaultQuestionCount: u.defaultQuestionCount,
      ttsAutoRead: u.ttsAutoRead,
      ttsRate: u.ttsRate,
      savedResumeText: u.savedResumeText || '',
    };
  }

  static async updateSettings(
    firebaseUid: string,
    payload: {
      displayName?: string;
      targetRole?: string;
      targetLevel?: string;
      defaultQuestionCount?: number;
      ttsAutoRead?: boolean;
      ttsRate?: string;
      savedResumeText?: string;
    }
  ) {
    const count = payload.defaultQuestionCount
      ? Math.max(10, Math.min(15, Number(payload.defaultQuestionCount)))
      : undefined;

    await db
      .update(usersTable)
      .set({
        ...(payload.displayName !== undefined ? { displayName: payload.displayName } : {}),
        ...(payload.targetRole !== undefined ? { targetRole: payload.targetRole } : {}),
        ...(payload.targetLevel !== undefined ? { targetLevel: payload.targetLevel } : {}),
        ...(count !== undefined ? { defaultQuestionCount: count } : {}),
        ...(payload.ttsAutoRead !== undefined ? { ttsAutoRead: Boolean(payload.ttsAutoRead) } : {}),
        ...(payload.ttsRate !== undefined ? { ttsRate: String(payload.ttsRate) } : {}),
        ...(payload.savedResumeText !== undefined
          ? { savedResumeText: payload.savedResumeText }
          : {}),
      })
      .where(eq(usersTable.firebaseUid, firebaseUid));

    return this.getSettings(firebaseUid);
  }

  static async resetPracticeHistory(firebaseUid: string) {
    await Promise.all([
      db.delete(weaknessesTable).where(eq(weaknessesTable.userId, firebaseUid)),
      db.delete(quizSubmissionsTable).where(eq(quizSubmissionsTable.userId, firebaseUid)),
      db.delete(interviewRecordsTable).where(eq(interviewRecordsTable.userId, firebaseUid)),
      db.delete(interviews).where(eq(interviews.userId, firebaseUid)),
    ]);
    await db
      .update(usersTable)
      .set({ performanceScore: 0 })
      .where(eq(usersTable.firebaseUid, firebaseUid));
  }
}

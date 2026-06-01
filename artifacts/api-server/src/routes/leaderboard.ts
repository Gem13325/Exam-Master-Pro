import { Router } from "express";
import { db } from "@workspace/db";
import { resultsTable, usersTable, classesTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

router.get("/leaderboard", async (req, res) => {
  const { examId, classId, subjectId, limit = "50" } = req.query as Record<string, string>;

  const allResults = await db.select().from(resultsTable);
  const users = await db.select().from(usersTable).where(eq(usersTable.role, "student"));
  const classes = await db.select().from(classesTable);

  const userMap = new Map(users.map((u) => [u.id, u]));
  const classMap = new Map(classes.map((c) => [c.id, c.name]));

  // Group results by student
  const studentStats = new Map<number, {
    totalScore: number;
    totalMarks: number;
    examsCount: number;
    percentages: number[];
  }>();

  for (const r of allResults) {
    if (!studentStats.has(r.studentId)) {
      studentStats.set(r.studentId, { totalScore: 0, totalMarks: 0, examsCount: 0, percentages: [] });
    }
    const s = studentStats.get(r.studentId)!;
    s.totalScore += Number(r.score);
    s.totalMarks += Number(r.totalMarks);
    s.examsCount++;
    s.percentages.push(Number(r.percentage));
  }

  let entries = Array.from(studentStats.entries())
    .map(([studentId, stats]) => {
      const user = userMap.get(studentId);
      if (!user) return null;
      const avgPct = stats.percentages.length
        ? stats.percentages.reduce((a, b) => a + b, 0) / stats.percentages.length
        : 0;
      return {
        studentId,
        studentName: user.name,
        studentNameTamil: user.nameTamil ?? null,
        rollNumber: user.rollNumber ?? null,
        className: user.classId ? classMap.get(user.classId) ?? null : null,
        totalScore: stats.totalScore,
        totalMarks: stats.totalMarks,
        averagePercentage: Math.round(avgPct * 100) / 100,
        examsCount: stats.examsCount,
        badgeCount: 0,
      };
    })
    .filter(Boolean) as any[];

  entries.sort((a, b) => b.totalScore - a.totalScore);
  entries = entries.slice(0, parseInt(limit));

  entries = entries.map((e, i) => ({ ...e, rank: i + 1 }));

  const first = entries[0];
  res.json({
    entries,
    firstRankHolder: first?.studentName ?? "N/A",
    firstRankHolderTamil: first?.studentNameTamil ?? null,
    firstRankScore: first?.totalScore ?? 0,
    totalParticipants: entries.length,
  });
});

export default router;

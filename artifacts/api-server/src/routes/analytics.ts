import { Router } from "express";
import { db } from "@workspace/db";
import {
  usersTable, examsTable, questionsTable, attemptsTable,
  resultsTable, auditLogsTable, examQuestionsTable, gradesTable
} from "@workspace/db";
import { eq, count, sql } from "drizzle-orm";

const router = Router();

router.get("/analytics/dashboard", async (_req, res) => {
  const [
    studentCount, staffCount, examCount, questionCount,
    activeExams, completedExams, recentExams, upcomingExams, allResults, recentActivity
  ] = await Promise.all([
    db.select({ count: count() }).from(usersTable).where(eq(usersTable.role, "student")),
    db.select({ count: count() }).from(usersTable).where(eq(usersTable.role, "staff")),
    db.select({ count: count() }).from(examsTable),
    db.select({ count: count() }).from(questionsTable),
    db.select({ count: count() }).from(examsTable).where(sql`status IN ('published', 'ongoing')`),
    db.select({ count: count() }).from(examsTable).where(eq(examsTable.status, "completed")),
    db.select().from(examsTable).orderBy(examsTable.createdAt).limit(5),
    db.select().from(examsTable).where(eq(examsTable.status, "published")).limit(5),
    db.select().from(resultsTable),
    db.select().from(auditLogsTable).orderBy(auditLogsTable.createdAt).limit(10),
  ]);

  const passRate = allResults.length
    ? (allResults.filter((r) => r.isPassed).length / allResults.length) * 100
    : 0;

  // top performers
  const studentStats = new Map<number, { totalScore: number; examsCount: number }>();
  for (const r of allResults) {
    if (!studentStats.has(r.studentId)) studentStats.set(r.studentId, { totalScore: 0, examsCount: 0 });
    const s = studentStats.get(r.studentId)!;
    s.totalScore += Number(r.score);
    s.examsCount++;
  }

  const users = await db.select().from(usersTable).where(eq(usersTable.role, "student"));
  const userMap = new Map(users.map((u) => [u.id, u]));

  const topPerformers = Array.from(studentStats.entries())
    .map(([sid, s]) => {
      const u = userMap.get(sid);
      return {
        rank: 0,
        studentId: sid,
        studentName: u?.name ?? "Unknown",
        studentNameTamil: u?.nameTamil ?? null,
        rollNumber: u?.rollNumber ?? null,
        className: null,
        totalScore: s.totalScore,
        totalMarks: 0,
        averagePercentage: 0,
        examsCount: s.examsCount,
        badgeCount: 0,
      };
    })
    .sort((a, b) => b.totalScore - a.totalScore)
    .slice(0, 5)
    .map((e, i) => ({ ...e, rank: i + 1 }));

  function fmtExam(e: typeof examsTable.$inferSelect) {
    return {
      ...e,
      totalMarks: Number(e.totalMarks),
      passingMarks: Number(e.passingMarks),
      scheduledAt: e.scheduledAt?.toISOString() ?? null,
      endsAt: e.endsAt?.toISOString() ?? null,
      createdAt: e.createdAt.toISOString(),
      questionCount: 0,
      attemptCount: 0,
    };
  }

  res.json({
    totalStudents: Number(studentCount[0].count),
    totalStaff: Number(staffCount[0].count),
    totalExams: Number(examCount[0].count),
    totalQuestions: Number(questionCount[0].count),
    activeExams: Number(activeExams[0].count),
    completedExams: Number(completedExams[0].count),
    averagePassRate: Math.round(passRate * 100) / 100,
    recentExams: recentExams.map(fmtExam),
    upcomingExams: upcomingExams.map(fmtExam),
    recentActivity: recentActivity.map((l) => ({
      ...l,
      userName: null,
      createdAt: l.createdAt.toISOString(),
    })),
    topPerformers,
  });
});

router.get("/analytics/exam/:examId", async (req, res) => {
  const examId = parseInt(req.params.examId);
  const [exam] = await db.select().from(examsTable).where(eq(examsTable.id, examId)).limit(1);
  if (!exam) return res.status(404).json({ error: "Exam not found" });

  const results = await db.select().from(resultsTable).where(eq(resultsTable.examId, examId));
  const scores = results.map((r) => Number(r.percentage));

  const dist = [
    { range: "0-39%", count: 0 },
    { range: "40-49%", count: 0 },
    { range: "50-59%", count: 0 },
    { range: "60-69%", count: 0 },
    { range: "70-79%", count: 0 },
    { range: "80-89%", count: 0 },
    { range: "90-100%", count: 0 },
  ];
  for (const pct of scores) {
    if (pct < 40) dist[0].count++;
    else if (pct < 50) dist[1].count++;
    else if (pct < 60) dist[2].count++;
    else if (pct < 70) dist[3].count++;
    else if (pct < 80) dist[4].count++;
    else if (pct < 90) dist[5].count++;
    else dist[6].count++;
  }

  const passed = results.filter((r) => r.isPassed).length;
  const avgScore = scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : 0;

  // Question stats
  const attempts = await db.select().from(attemptsTable).where(eq(attemptsTable.examId, examId));
  const grades = await Promise.all(attempts.map((a) =>
    db.select().from(gradesTable).where(eq(gradesTable.attemptId, a.id))
  ));
  const allGrades = grades.flat();

  const examQs = await db.select().from(examQuestionsTable).where(eq(examQuestionsTable.examId, examId));
  const qIds = examQs.map((q) => q.questionId);
  let qs: any[] = [];
  if (qIds.length) {
    qs = await db.select().from(questionsTable).where(sql`${questionsTable.id} = ANY(${qIds})`);
  }

  const questionStats = qs.map((q) => {
    const qGrades = allGrades.filter((g) => g.questionId === q.id);
    const correct = qGrades.filter((g) => Number(g.marksAwarded) > 0).length;
    return {
      questionId: q.id,
      text: q.text,
      correctCount: correct,
      totalCount: qGrades.length,
      correctRate: qGrades.length ? Math.round((correct / qGrades.length) * 100) : 0,
    };
  });

  res.json({
    examId,
    examTitle: exam.title,
    totalAttempts: results.length,
    passCount: passed,
    failCount: results.length - passed,
    averageScore: Math.round(avgScore * 100) / 100,
    highestScore: scores.length ? Math.max(...scores) : 0,
    lowestScore: scores.length ? Math.min(...scores) : 0,
    passRate: results.length ? Math.round((passed / results.length) * 100) : 0,
    scoreDistribution: dist,
    questionStats,
  });
});

router.get("/analytics/student/:studentId", async (req, res) => {
  const studentId = parseInt(req.params.studentId);
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, studentId)).limit(1);
  if (!user) return res.status(404).json({ error: "Student not found" });

  const results = await db.select().from(resultsTable).where(eq(resultsTable.studentId, studentId));
  const exams = await db.select().from(examsTable);
  const examMap = new Map(exams.map((e) => [e.id, e]));

  const percentages = results.map((r) => Number(r.percentage));
  const avgPct = percentages.length ? percentages.reduce((a, b) => a + b, 0) / percentages.length : 0;
  const bestRank = results.reduce((min, r) => r.rank && r.rank > 0 ? Math.min(min, r.rank) : min, Infinity);

  const progressOverTime = results
    .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())
    .map((r) => ({
      examTitle: examMap.get(r.examId)?.title ?? "Unknown",
      score: Number(r.score),
      percentage: Number(r.percentage),
      date: r.createdAt.toISOString(),
    }));

  // Subject performance
  const subjectPerf = new Map<string, { percentages: number[]; count: number }>();
  for (const r of results) {
    const exam = examMap.get(r.examId);
    const subjectName = exam?.subjectId ? String(exam.subjectId) : "General";
    if (!subjectPerf.has(subjectName)) subjectPerf.set(subjectName, { percentages: [], count: 0 });
    subjectPerf.get(subjectName)!.percentages.push(Number(r.percentage));
    subjectPerf.get(subjectName)!.count++;
  }

  res.json({
    studentId,
    studentName: user.name,
    totalExams: results.length,
    passedExams: results.filter((r) => r.isPassed).length,
    averagePercentage: Math.round(avgPct * 100) / 100,
    bestRank: bestRank === Infinity ? null : bestRank,
    subjectPerformance: Array.from(subjectPerf.entries()).map(([subjectName, data]) => ({
      subjectName,
      averagePercentage: Math.round(data.percentages.reduce((a, b) => a + b, 0) / data.percentages.length * 100) / 100,
      examsCount: data.count,
    })),
    progressOverTime,
  });
});

export default router;

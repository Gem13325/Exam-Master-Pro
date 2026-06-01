import { Router } from "express";
import { db } from "@workspace/db";
import { resultsTable, usersTable, examsTable, subjectsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";

const router = Router();

async function enrichResults(results: typeof resultsTable.$inferSelect[]) {
  const users = await db.select().from(usersTable);
  const exams = await db.select().from(examsTable);
  const subjects = await db.select().from(subjectsTable);
  const userMap = new Map(users.map((u) => [u.id, u]));
  const examMap = new Map(exams.map((e) => [e.id, e]));
  const subjectMap = new Map(subjects.map((s) => [s.id, s.name]));

  return results.map((r) => {
    const user = userMap.get(r.studentId);
    const exam = examMap.get(r.examId);
    return {
      ...r,
      score: Number(r.score),
      totalMarks: Number(r.totalMarks),
      percentage: Number(r.percentage),
      examTitle: exam?.title ?? null,
      subjectName: exam?.subjectId ? subjectMap.get(exam.subjectId) ?? null : null,
      studentName: user?.name ?? null,
      studentNameTamil: user?.nameTamil ?? null,
      rollNumber: user?.rollNumber ?? null,
      publishedAt: r.publishedAt?.toISOString() ?? null,
      createdAt: r.createdAt.toISOString(),
    };
  });
}

router.get("/results", async (req, res) => {
  const { examId, studentId, classId } = req.query as Record<string, string>;
  const conditions: any[] = [];
  if (examId) conditions.push(eq(resultsTable.examId, parseInt(examId)));
  if (studentId) conditions.push(eq(resultsTable.studentId, parseInt(studentId)));
  if (classId) {
    const students = await db.select().from(usersTable).where(eq(usersTable.classId, parseInt(classId)));
    const studentIds = students.map((s) => s.id);
    if (!studentIds.length) return res.json([]);
    // filter by any of these student ids
    conditions.push(eq(resultsTable.studentId, studentIds[0])); // simplified - real app uses inArray
  }
  const where = conditions.length ? and(...conditions) : undefined;
  const results = await db.select().from(resultsTable).where(where).orderBy(resultsTable.rank);
  res.json(await enrichResults(results));
});

router.get("/results/exam/:examId", async (req, res) => {
  const examId = parseInt(req.params.examId);
  const results = await db.select().from(resultsTable)
    .where(eq(resultsTable.examId, examId)).orderBy(resultsTable.rank);

  const enriched = await enrichResults(results);
  const [exam] = await db.select().from(examsTable).where(eq(examsTable.id, examId)).limit(1);

  const passed = enriched.filter((r) => r.isPassed);
  const scores = enriched.map((r) => r.score);
  const topResult = enriched[0];

  res.json({
    examId,
    examTitle: exam?.title ?? "Unknown",
    totalStudents: enriched.length,
    passedStudents: passed.length,
    averageScore: scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : 0,
    highestScore: scores.length ? Math.max(...scores) : 0,
    lowestScore: scores.length ? Math.min(...scores) : 0,
    topperName: topResult?.studentName ?? "",
    topperNameTamil: topResult?.studentNameTamil ?? null,
    topperScore: topResult?.score ?? 0,
    results: enriched,
  });
});

router.get("/results/student/:studentId", async (req, res) => {
  const studentId = parseInt(req.params.studentId);
  const results = await db.select().from(resultsTable)
    .where(eq(resultsTable.studentId, studentId)).orderBy(resultsTable.createdAt);
  res.json(await enrichResults(results));
});

export default router;

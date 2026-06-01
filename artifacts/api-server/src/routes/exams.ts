import { Router } from "express";
import { db } from "@workspace/db";
import {
  examsTable, examQuestionsTable, questionsTable, subjectsTable, classesTable,
  attemptsTable, resultsTable
} from "@workspace/db";
import { eq, ilike, and, count, sql } from "drizzle-orm";

const router = Router();

function fmtExam(e: typeof examsTable.$inferSelect, extras: Record<string, any> = {}) {
  return {
    ...e,
    totalMarks: Number(e.totalMarks),
    passingMarks: Number(e.passingMarks),
    scheduledAt: e.scheduledAt?.toISOString() ?? null,
    endsAt: e.endsAt?.toISOString() ?? null,
    createdAt: e.createdAt.toISOString(),
    ...extras,
  };
}

router.get("/exams", async (req, res) => {
  const { classId, subjectId, status, search } = req.query as Record<string, string>;
  const conditions: any[] = [];
  if (classId) conditions.push(eq(examsTable.classId, parseInt(classId)));
  if (subjectId) conditions.push(eq(examsTable.subjectId, parseInt(subjectId)));
  if (status) conditions.push(eq(examsTable.status, status));
  if (search) conditions.push(ilike(examsTable.title, `%${search}%`));
  const where = conditions.length ? and(...conditions) : undefined;

  const exams = await db.select().from(examsTable).where(where).orderBy(examsTable.createdAt);
  const subjects = await db.select().from(subjectsTable);
  const classes = await db.select().from(classesTable);
  const subjectMap = new Map(subjects.map((s) => [s.id, s.name]));
  const classMap = new Map(classes.map((c) => [c.id, c.name]));

  // get question counts
  const qCounts = await db.select({ examId: examQuestionsTable.examId, cnt: count() })
    .from(examQuestionsTable).groupBy(examQuestionsTable.examId);
  const qCountMap = new Map(qCounts.map((q) => [q.examId, Number(q.cnt)]));

  const aCounts = await db.select({ examId: attemptsTable.examId, cnt: count() })
    .from(attemptsTable).groupBy(attemptsTable.examId);
  const aCountMap = new Map(aCounts.map((a) => [a.examId, Number(a.cnt)]));

  res.json(exams.map((e) => fmtExam(e, {
    subjectName: e.subjectId ? subjectMap.get(e.subjectId) ?? null : null,
    className: e.classId ? classMap.get(e.classId) ?? null : null,
    questionCount: qCountMap.get(e.id) ?? 0,
    attemptCount: aCountMap.get(e.id) ?? 0,
  })));
});

router.post("/exams", async (req, res) => {
  const { title, titleTamil, description, subjectId, classId, totalMarks, passingMarks, durationMinutes, scheduledAt, endsAt } = req.body;
  if (!title) return res.status(400).json({ error: "title required" });
  const [exam] = await db.insert(examsTable).values({
    title, titleTamil, description,
    subjectId: subjectId ?? null,
    classId: classId ?? null,
    totalMarks: String(totalMarks ?? 100),
    passingMarks: String(passingMarks ?? 35),
    durationMinutes: durationMinutes ?? 60,
    scheduledAt: scheduledAt ? new Date(scheduledAt) : null,
    endsAt: endsAt ? new Date(endsAt) : null,
  }).returning();
  res.status(201).json(fmtExam(exam, { questionCount: 0, attemptCount: 0 }));
});

router.get("/exams/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const [exam] = await db.select().from(examsTable).where(eq(examsTable.id, id)).limit(1);
  if (!exam) return res.status(404).json({ error: "Exam not found" });

  const examQs = await db.select().from(examQuestionsTable)
    .where(eq(examQuestionsTable.examId, id)).orderBy(examQuestionsTable.orderIndex);
  const questionIds = examQs.map((eq) => eq.questionId);

  let questions: any[] = [];
  if (questionIds.length > 0) {
    questions = await db.select().from(questionsTable)
      .where(sql`${questionsTable.id} = ANY(${questionIds})`);
    questions = questions.map((q) => ({
      ...q,
      marks: Number(q.marks),
      options: q.options ?? null,
      createdAt: q.createdAt.toISOString(),
    }));
  }

  const [cnt] = await db.select({ count: count() }).from(attemptsTable).where(eq(attemptsTable.examId, id));

  res.json({
    ...fmtExam(exam),
    questions,
    attemptCount: Number(cnt.count),
  });
});

router.patch("/exams/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const { title, titleTamil, description, subjectId, classId, totalMarks, passingMarks, durationMinutes, scheduledAt, endsAt, status } = req.body;
  const [exam] = await db.update(examsTable).set({
    ...(title !== undefined && { title }),
    ...(titleTamil !== undefined && { titleTamil }),
    ...(description !== undefined && { description }),
    ...(subjectId !== undefined && { subjectId }),
    ...(classId !== undefined && { classId }),
    ...(totalMarks !== undefined && { totalMarks: String(totalMarks) }),
    ...(passingMarks !== undefined && { passingMarks: String(passingMarks) }),
    ...(durationMinutes !== undefined && { durationMinutes }),
    ...(scheduledAt !== undefined && { scheduledAt: new Date(scheduledAt) }),
    ...(endsAt !== undefined && { endsAt: new Date(endsAt) }),
    ...(status !== undefined && { status }),
    updatedAt: new Date(),
  }).where(eq(examsTable.id, id)).returning();
  if (!exam) return res.status(404).json({ error: "Exam not found" });
  res.json(fmtExam(exam));
});

router.delete("/exams/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  await db.delete(examsTable).where(eq(examsTable.id, id));
  res.status(204).send();
});

router.post("/exams/:id/publish", async (req, res) => {
  const id = parseInt(req.params.id);
  await db.update(examsTable).set({ status: "published", updatedAt: new Date() }).where(eq(examsTable.id, id));
  res.json({ success: true });
});

router.post("/exams/:id/results/publish", async (req, res) => {
  const id = parseInt(req.params.id);
  await db.update(examsTable).set({ status: "results_published", updatedAt: new Date() }).where(eq(examsTable.id, id));
  await db.update(resultsTable).set({ publishedAt: new Date() }).where(eq(resultsTable.examId, id));
  res.json({ success: true });
});

// GET /api/exams/:id/questions
router.get("/exams/:id/questions", async (req, res) => {
  const examId = parseInt(req.params.id);
  const examQs = await db.select().from(examQuestionsTable)
    .where(eq(examQuestionsTable.examId, examId)).orderBy(examQuestionsTable.orderIndex);
  const questionIds = examQs.map((eq) => eq.questionId);
  if (!questionIds.length) return res.json([]);
  const questions = await db.select().from(questionsTable)
    .where(sql`${questionsTable.id} = ANY(${questionIds})`);
  res.json(questions.map((q) => ({
    ...q,
    marks: Number(q.marks),
    options: q.options ?? null,
    createdAt: q.createdAt.toISOString(),
  })));
});

// POST /api/exams/:id/questions
router.post("/exams/:id/questions", async (req, res) => {
  const examId = parseInt(req.params.id);
  const { questionIds } = req.body as { questionIds: number[] };
  if (!Array.isArray(questionIds)) return res.status(400).json({ error: "questionIds required" });

  // Remove existing
  await db.delete(examQuestionsTable).where(eq(examQuestionsTable.examId, examId));

  // Insert new
  if (questionIds.length > 0) {
    await db.insert(examQuestionsTable).values(
      questionIds.map((qId, idx) => ({ examId, questionId: qId, orderIndex: idx }))
    );
  }
  res.json({ success: true });
});

export default router;

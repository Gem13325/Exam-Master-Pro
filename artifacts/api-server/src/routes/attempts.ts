import { Router } from "express";
import { db } from "@workspace/db";
import {
  attemptsTable, examsTable, examQuestionsTable, questionsTable,
  usersTable, gradesTable, resultsTable
} from "@workspace/db";
import { eq, and, sql } from "drizzle-orm";

const router = Router();

function gradeLabel(pct: number, passingPct: number): string {
  if (pct < passingPct) return "F";
  if (pct >= 90) return "A+";
  if (pct >= 80) return "A";
  if (pct >= 70) return "B";
  if (pct >= 60) return "C";
  return "D";
}

async function autoGrade(attemptId: number, examId: number, answers: Record<string, string>) {
  // Load questions
  const examQs = await db.select().from(examQuestionsTable).where(eq(examQuestionsTable.examId, examId));
  if (!examQs.length) return 0;

  const questionIds = examQs.map((eq) => eq.questionId);
  const questions = await db.select().from(questionsTable)
    .where(sql`${questionsTable.id} = ANY(${questionIds})`);

  let totalScore = 0;
  const gradeRows: any[] = [];

  for (const q of questions) {
    const answer = answers[String(q.id)] ?? null;
    let awarded = 0;
    if (q.type === "mcq" || q.type === "true_false") {
      if (answer && q.correctAnswer && answer === q.correctAnswer) {
        awarded = Number(q.marks);
      }
    }
    // essay and short_answer need manual grading — default 0
    totalScore += awarded;
    gradeRows.push({ attemptId, questionId: q.id, marksAwarded: String(awarded) });
  }

  // Insert grades
  if (gradeRows.length > 0) {
    await db.insert(gradesTable).values(gradeRows).onConflictDoNothing();
  }

  return totalScore;
}

router.get("/attempts", async (req, res) => {
  const { examId, studentId, status } = req.query as Record<string, string>;
  const conditions: any[] = [];
  if (examId) conditions.push(eq(attemptsTable.examId, parseInt(examId)));
  if (studentId) conditions.push(eq(attemptsTable.studentId, parseInt(studentId)));
  if (status) conditions.push(eq(attemptsTable.status, status));
  const where = conditions.length ? and(...conditions) : undefined;
  const attempts = await db.select().from(attemptsTable).where(where).orderBy(attemptsTable.createdAt);

  const exams = await db.select().from(examsTable);
  const users = await db.select().from(usersTable);
  const examMap = new Map(exams.map((e) => [e.id, { title: e.title, totalMarks: Number(e.totalMarks) }]));
  const userMap = new Map(users.map((u) => [u.id, u.name]));

  res.json(attempts.map((a) => {
    const exam = examMap.get(a.examId);
    const score = a.score ? Number(a.score) : null;
    const totalMarks = exam?.totalMarks ?? null;
    const pct = score !== null && totalMarks ? (score / totalMarks) * 100 : null;
    return {
      ...a,
      score,
      totalMarks,
      percentage: pct ? Math.round(pct * 100) / 100 : null,
      rank: null,
      examTitle: exam?.title ?? null,
      studentName: userMap.get(a.studentId) ?? null,
      startedAt: a.startedAt.toISOString(),
      submittedAt: a.submittedAt?.toISOString() ?? null,
      createdAt: a.createdAt.toISOString(),
    };
  }));
});

router.post("/attempts", async (req, res) => {
  const { examId } = req.body;
  if (!examId) return res.status(400).json({ error: "examId required" });

  const [exam] = await db.select().from(examsTable).where(eq(examsTable.id, examId)).limit(1);
  if (!exam) return res.status(404).json({ error: "Exam not found" });

  const [attempt] = await db.insert(attemptsTable).values({
    examId,
    studentId: 1, // Will be replaced by actual auth middleware
    status: "in_progress",
    answers: {},
  }).returning();

  // Load questions for the attempt
  const examQs = await db.select().from(examQuestionsTable)
    .where(eq(examQuestionsTable.examId, examId)).orderBy(examQuestionsTable.orderIndex);
  const questionIds = examQs.map((eq) => eq.questionId);
  let questions: any[] = [];
  if (questionIds.length > 0) {
    const qs = await db.select().from(questionsTable)
      .where(sql`${questionsTable.id} = ANY(${questionIds})`);
    questions = qs.map((q) => ({
      questionId: q.id,
      text: q.text,
      textTamil: q.textTamil,
      type: q.type,
      marks: Number(q.marks),
      options: q.options ?? null,
      givenAnswer: null,
      isCorrect: null,
      marksAwarded: null,
    }));
  }

  res.status(201).json({
    ...attempt,
    examTitle: exam.title,
    durationMinutes: exam.durationMinutes,
    score: null,
    totalMarks: Number(exam.totalMarks),
    questions,
    startedAt: attempt.startedAt.toISOString(),
    submittedAt: null,
    createdAt: attempt.createdAt.toISOString(),
  });
});

router.get("/attempts/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const [attempt] = await db.select().from(attemptsTable).where(eq(attemptsTable.id, id)).limit(1);
  if (!attempt) return res.status(404).json({ error: "Attempt not found" });

  const [exam] = await db.select().from(examsTable).where(eq(examsTable.id, attempt.examId)).limit(1);
  const answers = (attempt.answers as Record<string, string>) ?? {};

  const examQs = await db.select().from(examQuestionsTable)
    .where(eq(examQuestionsTable.examId, attempt.examId)).orderBy(examQuestionsTable.orderIndex);
  const questionIds = examQs.map((eq) => eq.questionId);

  let questions: any[] = [];
  if (questionIds.length > 0) {
    const qs = await db.select().from(questionsTable)
      .where(sql`${questionsTable.id} = ANY(${questionIds})`);
    const grades = await db.select().from(gradesTable).where(eq(gradesTable.attemptId, id));
    const gradeMap = new Map(grades.map((g) => [g.questionId, g]));

    questions = qs.map((q) => {
      const given = answers[String(q.id)] ?? null;
      const grade = gradeMap.get(q.id);
      const isCorrect = grade ? Number(grade.marksAwarded) > 0 : (given && q.correctAnswer ? given === q.correctAnswer : null);
      return {
        questionId: q.id,
        text: q.text,
        textTamil: q.textTamil,
        type: q.type,
        marks: Number(q.marks),
        options: q.options ?? null,
        givenAnswer: given,
        isCorrect,
        marksAwarded: grade ? Number(grade.marksAwarded) : null,
      };
    });
  }

  res.json({
    ...attempt,
    examTitle: exam?.title ?? null,
    durationMinutes: exam?.durationMinutes ?? 60,
    score: attempt.score ? Number(attempt.score) : null,
    totalMarks: exam ? Number(exam.totalMarks) : null,
    questions,
    startedAt: attempt.startedAt.toISOString(),
    submittedAt: attempt.submittedAt?.toISOString() ?? null,
    createdAt: attempt.createdAt.toISOString(),
  });
});

router.post("/attempts/:id/answer", async (req, res) => {
  const id = parseInt(req.params.id);
  const { questionId, answer } = req.body;

  const [attempt] = await db.select().from(attemptsTable).where(eq(attemptsTable.id, id)).limit(1);
  if (!attempt) return res.status(404).json({ error: "Attempt not found" });
  if (attempt.status !== "in_progress") return res.status(400).json({ error: "Attempt already submitted" });

  const currentAnswers = (attempt.answers as Record<string, string>) ?? {};
  currentAnswers[String(questionId)] = answer;

  await db.update(attemptsTable).set({ answers: currentAnswers }).where(eq(attemptsTable.id, id));
  res.json({ success: true });
});

router.post("/attempts/:id/submit", async (req, res) => {
  const id = parseInt(req.params.id);
  const [attempt] = await db.select().from(attemptsTable).where(eq(attemptsTable.id, id)).limit(1);
  if (!attempt) return res.status(404).json({ error: "Attempt not found" });
  if (attempt.status !== "in_progress") return res.status(400).json({ error: "Already submitted" });

  const answers = (attempt.answers as Record<string, string>) ?? {};
  const score = await autoGrade(id, attempt.examId, answers);

  const [exam] = await db.select().from(examsTable).where(eq(examsTable.id, attempt.examId)).limit(1);
  const totalMarks = Number(exam?.totalMarks ?? 100);
  const passingMarks = Number(exam?.passingMarks ?? 35);
  const pct = (score / totalMarks) * 100;
  const isPassed = score >= passingMarks;

  const [updated] = await db.update(attemptsTable).set({
    status: "submitted",
    score: String(score),
    submittedAt: new Date(),
  }).where(eq(attemptsTable.id, id)).returning();

  // Upsert result
  const existingResults = await db.select().from(resultsTable)
    .where(and(eq(resultsTable.examId, attempt.examId), eq(resultsTable.studentId, attempt.studentId)));

  if (existingResults.length > 0) {
    await db.update(resultsTable).set({
      score: String(score),
      percentage: String(Math.round(pct * 100) / 100),
      grade: gradeLabel(pct, (passingMarks / totalMarks) * 100),
      isPassed,
      attemptId: id,
      updatedAt: new Date(),
    }).where(and(eq(resultsTable.examId, attempt.examId), eq(resultsTable.studentId, attempt.studentId)));
  } else {
    await db.insert(resultsTable).values({
      examId: attempt.examId,
      studentId: attempt.studentId,
      attemptId: id,
      score: String(score),
      totalMarks: String(totalMarks),
      percentage: String(Math.round(pct * 100) / 100),
      grade: gradeLabel(pct, (passingMarks / totalMarks) * 100),
      isPassed,
      rank: 0,
    });
  }

  // Recalculate ranks
  const allResults = await db.select().from(resultsTable).where(eq(resultsTable.examId, attempt.examId));
  const sorted = allResults.sort((a, b) => Number(b.score) - Number(a.score));
  for (let i = 0; i < sorted.length; i++) {
    await db.update(resultsTable).set({ rank: i + 1 }).where(eq(resultsTable.id, sorted[i].id));
  }

  res.json({
    ...updated,
    score,
    totalMarks,
    percentage: Math.round(pct * 100) / 100,
    isPassed,
    startedAt: updated.startedAt.toISOString(),
    submittedAt: updated.submittedAt?.toISOString() ?? null,
    createdAt: updated.createdAt.toISOString(),
  });
});

// GET /api/attempts/:id/grades
router.get("/attempts/:id/grades", async (req, res) => {
  const id = parseInt(req.params.id);
  const grades = await db.select().from(gradesTable).where(eq(gradesTable.attemptId, id));
  res.json(grades.map((g) => ({
    ...g,
    marksAwarded: Number(g.marksAwarded),
    createdAt: g.createdAt.toISOString(),
  })));
});

// POST /api/attempts/:id/grades
router.post("/attempts/:id/grades", async (req, res) => {
  const id = parseInt(req.params.id);
  const { grades } = req.body as { grades: Array<{ questionId: number; marksAwarded: number; feedback?: string }> };

  const [attempt] = await db.select().from(attemptsTable).where(eq(attemptsTable.id, id)).limit(1);
  if (!attempt) return res.status(404).json({ error: "Attempt not found" });

  let totalScore = 0;
  for (const g of grades) {
    await db.update(gradesTable).set({
      marksAwarded: String(g.marksAwarded),
      feedback: g.feedback ?? null,
    }).where(and(eq(gradesTable.attemptId, id), eq(gradesTable.questionId, g.questionId)));
    totalScore += g.marksAwarded;
  }

  // Update attempt score
  const allGrades = await db.select().from(gradesTable).where(eq(gradesTable.attemptId, id));
  const finalScore = allGrades.reduce((sum, g) => sum + Number(g.marksAwarded), 0);

  const [exam] = await db.select().from(examsTable).where(eq(examsTable.id, attempt.examId)).limit(1);
  const totalMarks = Number(exam?.totalMarks ?? 100);
  const pct = (finalScore / totalMarks) * 100;
  const isPassed = finalScore >= Number(exam?.passingMarks ?? 35);

  await db.update(attemptsTable).set({ status: "graded", score: String(finalScore) }).where(eq(attemptsTable.id, id));

  // Update result
  await db.update(resultsTable).set({
    score: String(finalScore),
    percentage: String(Math.round(pct * 100) / 100),
    grade: gradeLabel(pct, (Number(exam?.passingMarks ?? 35) / totalMarks) * 100),
    isPassed,
    updatedAt: new Date(),
  }).where(and(eq(resultsTable.examId, attempt.examId), eq(resultsTable.studentId, attempt.studentId)));

  // Recalculate ranks
  const allResults = await db.select().from(resultsTable).where(eq(resultsTable.examId, attempt.examId));
  const sorted = allResults.sort((a, b) => Number(b.score) - Number(a.score));
  for (let i = 0; i < sorted.length; i++) {
    await db.update(resultsTable).set({ rank: i + 1 }).where(eq(resultsTable.id, sorted[i].id));
  }

  res.json({ success: true, totalScore: finalScore });
});

export default router;

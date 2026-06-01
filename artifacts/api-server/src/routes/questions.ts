import { Router } from "express";
import { db } from "@workspace/db";
import { questionsTable, subjectsTable } from "@workspace/db";
import { eq, ilike, and, count, sql } from "drizzle-orm";

const router = Router();

function fmtQ(q: typeof questionsTable.$inferSelect, subjectName?: string | null) {
  return {
    ...q,
    marks: Number(q.marks),
    options: q.options ?? null,
    subjectName: subjectName ?? null,
    createdAt: q.createdAt.toISOString(),
  };
}

router.get("/questions", async (req, res) => {
  const { subjectId, type, difficulty, search, page = "1", limit = "20" } = req.query as Record<string, string>;
  const offset = (parseInt(page) - 1) * parseInt(limit);

  const conditions: any[] = [];
  if (subjectId) conditions.push(eq(questionsTable.subjectId, parseInt(subjectId)));
  if (type) conditions.push(eq(questionsTable.type, type));
  if (difficulty) conditions.push(eq(questionsTable.difficulty, difficulty));
  if (search) conditions.push(ilike(questionsTable.text, `%${search}%`));

  const where = conditions.length ? and(...conditions) : undefined;
  const [questions, totalResult] = await Promise.all([
    db.select().from(questionsTable).where(where).limit(parseInt(limit)).offset(offset).orderBy(questionsTable.createdAt),
    db.select({ count: count() }).from(questionsTable).where(where),
  ]);

  const subjects = await db.select().from(subjectsTable);
  const subjectMap = new Map(subjects.map((s) => [s.id, s.name]));

  res.json({
    questions: questions.map((q) => fmtQ(q, q.subjectId ? subjectMap.get(q.subjectId) ?? null : null)),
    total: Number(totalResult[0].count),
    page: parseInt(page),
    limit: parseInt(limit),
  });
});

router.post("/questions", async (req, res) => {
  const { text, textTamil, type, difficulty, marks, subjectId, options, correctAnswer, explanation } = req.body;
  if (!text || !type) return res.status(400).json({ error: "text and type required" });
  const [q] = await db.insert(questionsTable).values({
    text, textTamil, type,
    difficulty: difficulty ?? "medium",
    marks: String(marks ?? 1),
    subjectId: subjectId ?? null,
    options: options ?? null,
    correctAnswer,
    explanation,
  }).returning();
  res.status(201).json(fmtQ(q));
});

router.get("/questions/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const [q] = await db.select().from(questionsTable).where(eq(questionsTable.id, id)).limit(1);
  if (!q) return res.status(404).json({ error: "Question not found" });
  let subjectName: string | null = null;
  if (q.subjectId) {
    const [s] = await db.select().from(subjectsTable).where(eq(subjectsTable.id, q.subjectId)).limit(1);
    subjectName = s?.name ?? null;
  }
  res.json(fmtQ(q, subjectName));
});

router.patch("/questions/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const { text, textTamil, type, difficulty, marks, subjectId, options, correctAnswer, explanation } = req.body;
  const [q] = await db.update(questionsTable).set({
    ...(text !== undefined && { text }),
    ...(textTamil !== undefined && { textTamil }),
    ...(type !== undefined && { type }),
    ...(difficulty !== undefined && { difficulty }),
    ...(marks !== undefined && { marks: String(marks) }),
    ...(subjectId !== undefined && { subjectId }),
    ...(options !== undefined && { options }),
    ...(correctAnswer !== undefined && { correctAnswer }),
    ...(explanation !== undefined && { explanation }),
    updatedAt: new Date(),
  }).where(eq(questionsTable.id, id)).returning();
  if (!q) return res.status(404).json({ error: "Question not found" });
  res.json(fmtQ(q));
});

router.delete("/questions/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  await db.delete(questionsTable).where(eq(questionsTable.id, id));
  res.status(204).send();
});

export default router;

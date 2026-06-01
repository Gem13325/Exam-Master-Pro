import { Router } from "express";
import { db } from "@workspace/db";
import { assignmentsTable, usersTable, examsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";

const router = Router();

function fmt(a: typeof assignmentsTable.$inferSelect, extras: Record<string, any> = {}) {
  return { ...a, ...extras, createdAt: a.createdAt.toISOString() };
}

router.get("/assignments", async (req, res) => {
  const { examId, studentId } = req.query as Record<string, string>;
  const conditions: any[] = [];
  if (examId) conditions.push(eq(assignmentsTable.examId, parseInt(examId)));
  if (studentId) conditions.push(eq(assignmentsTable.studentId, parseInt(studentId)));
  const where = conditions.length ? and(...conditions) : undefined;
  const assignments = await db.select().from(assignmentsTable).where(where);

  // Enrich with names
  const exams = await db.select().from(examsTable);
  const users = await db.select().from(usersTable);
  const examMap = new Map(exams.map((e) => [e.id, e.title]));
  const userMap = new Map(users.map((u) => [u.id, u.name]));

  res.json(assignments.map((a) => fmt(a, {
    examTitle: examMap.get(a.examId) ?? null,
    studentName: userMap.get(a.studentId) ?? null,
  })));
});

router.post("/assignments", async (req, res) => {
  const { examId, studentIds, classId } = req.body;
  if (!examId) return res.status(400).json({ error: "examId required" });

  let ids: number[] = studentIds ?? [];

  // If classId provided, assign all students in that class
  if (classId) {
    const students = await db.select().from(usersTable)
      .where(and(eq(usersTable.classId, parseInt(classId)), eq(usersTable.role, "student")));
    ids = [...new Set([...ids, ...students.map((s) => s.id)])];
  }

  if (!ids.length) return res.status(400).json({ error: "No students to assign" });

  const inserted = await db.insert(assignmentsTable).values(
    ids.map((sid) => ({ examId, studentId: sid }))
  ).onConflictDoNothing().returning();

  res.status(201).json(inserted.map((a) => fmt(a)));
});

router.delete("/assignments/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  await db.delete(assignmentsTable).where(eq(assignmentsTable.id, id));
  res.status(204).send();
});

export default router;

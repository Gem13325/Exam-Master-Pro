import { Router } from "express";
import { db } from "@workspace/db";
import { attendanceTable, usersTable, examsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";

const router = Router();

router.get("/attendance", async (req, res) => {
  const { examId, studentId, classId } = req.query as Record<string, string>;
  const conditions: any[] = [];
  if (examId) conditions.push(eq(attendanceTable.examId, parseInt(examId)));
  if (studentId) conditions.push(eq(attendanceTable.studentId, parseInt(studentId)));
  const where = conditions.length ? and(...conditions) : undefined;
  const records = await db.select().from(attendanceTable).where(where).orderBy(attendanceTable.markedAt);

  const users = await db.select().from(usersTable);
  const exams = await db.select().from(examsTable);
  const userMap = new Map(users.map((u) => [u.id, u.name]));
  const examMap = new Map(exams.map((e) => [e.id, e.title]));

  res.json(records.map((r) => ({
    ...r,
    studentName: userMap.get(r.studentId) ?? null,
    examTitle: examMap.get(r.examId) ?? null,
    markedAt: r.markedAt.toISOString(),
    createdAt: r.createdAt.toISOString(),
  })));
});

router.post("/attendance", async (req, res) => {
  const { examId, records } = req.body as { examId: number; records: Array<{ studentId: number; status: string }> };
  if (!examId || !Array.isArray(records)) return res.status(400).json({ error: "examId and records required" });

  for (const rec of records) {
    const existing = await db.select().from(attendanceTable)
      .where(and(eq(attendanceTable.examId, examId), eq(attendanceTable.studentId, rec.studentId)));
    if (existing.length > 0) {
      await db.update(attendanceTable).set({ status: rec.status, markedAt: new Date() })
        .where(and(eq(attendanceTable.examId, examId), eq(attendanceTable.studentId, rec.studentId)));
    } else {
      await db.insert(attendanceTable).values({ examId, studentId: rec.studentId, status: rec.status });
    }
  }

  res.json({ success: true });
});

export default router;

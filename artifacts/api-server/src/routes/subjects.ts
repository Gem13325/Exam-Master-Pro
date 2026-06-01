import { Router } from "express";
import { db } from "@workspace/db";
import { subjectsTable, classesTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

async function fmt(s: typeof subjectsTable.$inferSelect) {
  let className: string | null = null;
  if (s.classId) {
    const [cls] = await db.select().from(classesTable).where(eq(classesTable.id, s.classId)).limit(1);
    className = cls?.name ?? null;
  }
  return { ...s, className, createdAt: s.createdAt.toISOString() };
}

router.get("/subjects", async (req, res) => {
  const { classId } = req.query as { classId?: string };
  const subjects = classId
    ? await db.select().from(subjectsTable).where(eq(subjectsTable.classId, parseInt(classId))).orderBy(subjectsTable.name)
    : await db.select().from(subjectsTable).orderBy(subjectsTable.name);

  const classes = await db.select().from(classesTable);
  const classMap = new Map(classes.map((c) => [c.id, c.name]));

  res.json(subjects.map((s) => ({
    ...s,
    className: s.classId ? classMap.get(s.classId) ?? null : null,
    createdAt: s.createdAt.toISOString(),
  })));
});

router.post("/subjects", async (req, res) => {
  const { name, nameTamil, classId, code } = req.body;
  if (!name) return res.status(400).json({ error: "name required" });
  const [s] = await db.insert(subjectsTable).values({ name, nameTamil, classId: classId ?? null, code }).returning();
  res.status(201).json(await fmt(s));
});

router.patch("/subjects/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const { name, nameTamil, classId, code } = req.body;
  const [s] = await db.update(subjectsTable).set({
    ...(name !== undefined && { name }),
    ...(nameTamil !== undefined && { nameTamil }),
    ...(classId !== undefined && { classId }),
    ...(code !== undefined && { code }),
    updatedAt: new Date(),
  }).where(eq(subjectsTable.id, id)).returning();
  if (!s) return res.status(404).json({ error: "Subject not found" });
  res.json(await fmt(s));
});

router.delete("/subjects/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  await db.delete(subjectsTable).where(eq(subjectsTable.id, id));
  res.status(204).send();
});

export default router;

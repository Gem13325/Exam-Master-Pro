import { Router } from "express";
import { db } from "@workspace/db";
import { classesTable, usersTable } from "@workspace/db";
import { eq, count } from "drizzle-orm";

const router = Router();

function fmt(c: typeof classesTable.$inferSelect, studentCount = 0) {
  return { ...c, studentCount, createdAt: c.createdAt.toISOString() };
}

router.get("/classes", async (_req, res) => {
  const classes = await db.select().from(classesTable).orderBy(classesTable.name);
  const counts = await db.select({ classId: usersTable.classId, count: count() })
    .from(usersTable).where(eq(usersTable.role, "student")).groupBy(usersTable.classId);
  const countMap = new Map(counts.map((c) => [c.classId, Number(c.count)]));
  res.json(classes.map((c) => fmt(c, countMap.get(c.id) ?? 0)));
});

router.post("/classes", async (req, res) => {
  const { name, nameTamil, section, academicYear } = req.body;
  if (!name) return res.status(400).json({ error: "name required" });
  const [cls] = await db.insert(classesTable).values({ name, nameTamil, section, academicYear }).returning();
  res.status(201).json(fmt(cls));
});

router.get("/classes/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const [cls] = await db.select().from(classesTable).where(eq(classesTable.id, id)).limit(1);
  if (!cls) return res.status(404).json({ error: "Class not found" });
  const [cnt] = await db.select({ count: count() }).from(usersTable)
    .where(eq(usersTable.classId, id));
  res.json(fmt(cls, Number(cnt.count)));
});

router.patch("/classes/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const { name, nameTamil, section, academicYear } = req.body;
  const [cls] = await db.update(classesTable).set({
    ...(name !== undefined && { name }),
    ...(nameTamil !== undefined && { nameTamil }),
    ...(section !== undefined && { section }),
    ...(academicYear !== undefined && { academicYear }),
    updatedAt: new Date(),
  }).where(eq(classesTable.id, id)).returning();
  if (!cls) return res.status(404).json({ error: "Class not found" });
  res.json(fmt(cls));
});

router.delete("/classes/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  await db.delete(classesTable).where(eq(classesTable.id, id));
  res.status(204).send();
});

export default router;

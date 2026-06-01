import { Router } from "express";
import { db } from "@workspace/db";
import { usersTable, classesTable } from "@workspace/db";
import { eq, ilike, and, sql, count } from "drizzle-orm";
import { hashPassword } from "./auth";

const router = Router();

function formatUser(user: typeof usersTable.$inferSelect, className?: string | null) {
  const { passwordHash: _, ...safe } = user;
  return {
    ...safe,
    className: className ?? null,
    createdAt: user.createdAt.toISOString(),
  };
}

// GET /api/users
router.get("/users", async (req, res) => {
  const { role, classId, search, page = "1", limit = "20" } = req.query as Record<string, string>;
  const offset = (parseInt(page) - 1) * parseInt(limit);

  const conditions: any[] = [];
  if (role) conditions.push(eq(usersTable.role, role));
  if (classId) conditions.push(eq(usersTable.classId, parseInt(classId)));
  if (search) conditions.push(ilike(usersTable.name, `%${search}%`));

  const where = conditions.length > 0 ? and(...conditions) : undefined;

  const [users, totalResult] = await Promise.all([
    db.select().from(usersTable).where(where).limit(parseInt(limit)).offset(offset).orderBy(usersTable.name),
    db.select({ count: count() }).from(usersTable).where(where),
  ]);

  const classes = await db.select().from(classesTable);
  const classMap = new Map(classes.map((c) => [c.id, c.name]));

  res.json({
    users: users.map((u) => formatUser(u, u.classId ? classMap.get(u.classId) ?? null : null)),
    total: Number(totalResult[0].count),
    page: parseInt(page),
    limit: parseInt(limit),
  });
});

// POST /api/users
router.post("/users", async (req, res) => {
  const { username, password, name, nameTamil, email, phone, role, classId, rollNumber } = req.body;
  if (!username || !password || !name || !role) {
    return res.status(400).json({ error: "username, password, name and role are required" });
  }
  const [user] = await db.insert(usersTable).values({
    username,
    passwordHash: hashPassword(password),
    name,
    nameTamil,
    email,
    phone,
    role,
    classId: classId ?? null,
    rollNumber,
  }).returning();
  res.status(201).json(formatUser(user));
});

// GET /api/users/:id
router.get("/users/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, id)).limit(1);
  if (!user) return res.status(404).json({ error: "User not found" });
  let className: string | null = null;
  if (user.classId) {
    const [cls] = await db.select().from(classesTable).where(eq(classesTable.id, user.classId)).limit(1);
    className = cls?.name ?? null;
  }
  res.json(formatUser(user, className));
});

// PATCH /api/users/:id
router.patch("/users/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const { name, nameTamil, email, phone, classId, rollNumber, isActive } = req.body;
  const [user] = await db.update(usersTable).set({
    ...(name !== undefined && { name }),
    ...(nameTamil !== undefined && { nameTamil }),
    ...(email !== undefined && { email }),
    ...(phone !== undefined && { phone }),
    ...(classId !== undefined && { classId }),
    ...(rollNumber !== undefined && { rollNumber }),
    ...(isActive !== undefined && { isActive }),
    updatedAt: new Date(),
  }).where(eq(usersTable.id, id)).returning();
  if (!user) return res.status(404).json({ error: "User not found" });
  res.json(formatUser(user));
});

// DELETE /api/users/:id
router.delete("/users/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  await db.delete(usersTable).where(eq(usersTable.id, id));
  res.status(204).send();
});

// POST /api/users/:id/reset-password
router.post("/users/:id/reset-password", async (req, res) => {
  const id = parseInt(req.params.id);
  const { newPassword } = req.body;
  if (!newPassword) return res.status(400).json({ error: "newPassword required" });
  await db.update(usersTable).set({ passwordHash: hashPassword(newPassword), updatedAt: new Date() }).where(eq(usersTable.id, id));
  res.json({ success: true });
});

export default router;

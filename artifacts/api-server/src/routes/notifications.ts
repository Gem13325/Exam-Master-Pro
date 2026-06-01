import { Router } from "express";
import { db } from "@workspace/db";
import { notificationsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";

const router = Router();

router.get("/notifications", async (req, res) => {
  const { unread } = req.query as { unread?: string };
  const conditions: any[] = [];
  if (unread === "true") conditions.push(eq(notificationsTable.isRead, false));
  const where = conditions.length ? and(...conditions) : undefined;
  const notes = await db.select().from(notificationsTable).where(where).orderBy(notificationsTable.createdAt);
  res.json(notes.map((n) => ({ ...n, createdAt: n.createdAt.toISOString() })));
});

router.post("/notifications", async (req, res) => {
  const { title, message, type, targetUserId } = req.body;
  if (!title || !message) return res.status(400).json({ error: "title and message required" });
  const [n] = await db.insert(notificationsTable).values({
    userId: targetUserId ?? null,
    title,
    message,
    type: type ?? "system",
    isRead: false,
  }).returning();
  res.status(201).json({ ...n, createdAt: n.createdAt.toISOString() });
});

router.post("/notifications/:id/read", async (req, res) => {
  const id = parseInt(req.params.id);
  await db.update(notificationsTable).set({ isRead: true }).where(eq(notificationsTable.id, id));
  res.json({ success: true });
});

router.post("/notifications/read-all", async (_req, res) => {
  await db.update(notificationsTable).set({ isRead: true });
  res.json({ success: true });
});

export default router;

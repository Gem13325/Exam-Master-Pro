import { Router } from "express";
import { db } from "@workspace/db";
import { auditLogsTable, usersTable } from "@workspace/db";
import { eq, and, count } from "drizzle-orm";

const router = Router();

router.get("/audit-logs", async (req, res) => {
  const { userId, action, page = "1", limit = "20" } = req.query as Record<string, string>;
  const offset = (parseInt(page) - 1) * parseInt(limit);

  const conditions: any[] = [];
  if (userId) conditions.push(eq(auditLogsTable.userId, parseInt(userId)));
  if (action) conditions.push(eq(auditLogsTable.action, action));
  const where = conditions.length ? and(...conditions) : undefined;

  const [logs, totalResult] = await Promise.all([
    db.select().from(auditLogsTable).where(where).limit(parseInt(limit)).offset(offset).orderBy(auditLogsTable.createdAt),
    db.select({ count: count() }).from(auditLogsTable).where(where),
  ]);

  const users = await db.select().from(usersTable);
  const userMap = new Map(users.map((u) => [u.id, u.name]));

  res.json({
    logs: logs.map((l) => ({
      ...l,
      userName: userMap.get(l.userId) ?? null,
      createdAt: l.createdAt.toISOString(),
    })),
    total: Number(totalResult[0].count),
    page: parseInt(page),
    limit: parseInt(limit),
  });
});

export async function logAction(userId: number, action: string, entityType?: string, entityId?: number, details?: string) {
  try {
    await db.insert(auditLogsTable).values({ userId, action, entityType, entityId, details });
  } catch {
    // non-blocking
  }
}

export default router;

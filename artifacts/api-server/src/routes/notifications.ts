import { Router, type IRouter } from "express";
import { db, notificationsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";

const router: IRouter = Router();

function formatNotification(n: typeof notificationsTable.$inferSelect) {
  return {
    id: n.id, userId: n.userId, type: n.type, title: n.title,
    message: n.message, linkUrl: n.linkUrl, isRead: n.isRead,
    createdAt: n.createdAt.toISOString(),
  };
}

router.get("/notifications", async (req, res): Promise<void> => {
  const userId = 1;
  const { unreadOnly } = req.query as Record<string, string>;

  const conditions = [eq(notificationsTable.userId, userId)];
  if (unreadOnly === "true") conditions.push(eq(notificationsTable.isRead, false));

  const notifications = await db.select().from(notificationsTable).where(and(...conditions));
  res.json(notifications.map(formatNotification));
});

router.patch("/notifications/:notificationId/read", async (req, res): Promise<void> => {
  const notificationId = parseInt(Array.isArray(req.params.notificationId) ? req.params.notificationId[0] : req.params.notificationId, 10);
  const { isRead } = req.body;
  const [n] = await db.update(notificationsTable).set({ isRead }).where(eq(notificationsTable.id, notificationId)).returning();
  if (!n) { res.status(404).json({ error: "Not found" }); return; }
  res.json(formatNotification(n));
});

router.post("/notifications/read-all", async (_req, res): Promise<void> => {
  const userId = 1;
  const result = await db.update(notificationsTable).set({ isRead: true })
    .where(and(eq(notificationsTable.userId, userId), eq(notificationsTable.isRead, false))).returning();
  res.json({ count: result.length });
});

export default router;

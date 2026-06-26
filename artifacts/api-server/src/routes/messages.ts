import { Router, type IRouter } from "express";
import { db, conversationsTable, messagesTable, usersTable } from "@workspace/db";
import { eq, or, and } from "drizzle-orm";

const router: IRouter = Router();

router.get("/messages/conversations", async (_req, res): Promise<void> => {
  const userId = 1;
  const convs = await db.select().from(conversationsTable).where(
    or(eq(conversationsTable.participant1Id, userId), eq(conversationsTable.participant2Id, userId))
  );

  const formatted = await Promise.all(convs.map(async c => {
    const participantId = c.participant1Id === userId ? c.participant2Id : c.participant1Id;
    const [participant] = await db.select().from(usersTable).where(eq(usersTable.id, participantId));
    return {
      id: c.id,
      participantId,
      participantName: participant?.fullName ?? "Unknown",
      participantAvatar: participant?.avatarUrl ?? null,
      lastMessage: c.lastMessage,
      unreadCount: c.unreadCount,
      updatedAt: c.updatedAt.toISOString(),
    };
  }));
  res.json(formatted);
});

router.get("/messages/conversations/:conversationId", async (req, res): Promise<void> => {
  const conversationId = parseInt(Array.isArray(req.params.conversationId) ? req.params.conversationId[0] : req.params.conversationId, 10);
  const msgs = await db.select().from(messagesTable).where(eq(messagesTable.conversationId, conversationId));

  const formatted = await Promise.all(msgs.map(async m => {
    const [sender] = await db.select().from(usersTable).where(eq(usersTable.id, m.senderId));
    return {
      id: m.id, conversationId: m.conversationId, senderId: m.senderId,
      senderName: sender?.fullName ?? "Unknown",
      senderAvatar: sender?.avatarUrl ?? null,
      content: m.content, fileUrl: m.fileUrl, isRead: m.isRead,
      createdAt: m.createdAt.toISOString(),
    };
  }));
  res.json(formatted);
});

router.post("/messages", async (req, res): Promise<void> => {
  const { recipientId, content, fileUrl, conversationId } = req.body;
  const userId = 1;

  let convId = conversationId;
  if (!convId) {
    const existing = await db.select().from(conversationsTable).where(
      or(
        and(eq(conversationsTable.participant1Id, userId), eq(conversationsTable.participant2Id, parseInt(recipientId, 10))),
        and(eq(conversationsTable.participant1Id, parseInt(recipientId, 10)), eq(conversationsTable.participant2Id, userId))
      )
    );
    if (existing.length > 0) {
      convId = existing[0].id;
    } else {
      const [conv] = await db.insert(conversationsTable).values({
        participant1Id: userId, participant2Id: parseInt(recipientId, 10), lastMessage: content,
      }).returning();
      convId = conv.id;
    }
  }

  const [msg] = await db.insert(messagesTable).values({
    conversationId: convId, senderId: userId, content, fileUrl: fileUrl ?? null, isRead: false,
  }).returning();

  await db.update(conversationsTable).set({ lastMessage: content }).where(eq(conversationsTable.id, convId));

  const [sender] = await db.select().from(usersTable).where(eq(usersTable.id, userId));
  res.status(201).json({
    id: msg.id, conversationId: msg.conversationId, senderId: msg.senderId,
    senderName: sender?.fullName ?? "Unknown",
    senderAvatar: sender?.avatarUrl ?? null,
    content: msg.content, fileUrl: msg.fileUrl, isRead: msg.isRead,
    createdAt: msg.createdAt.toISOString(),
  });
});

export default router;

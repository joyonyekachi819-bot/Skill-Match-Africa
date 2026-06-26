import { Router, type IRouter } from "express";
import { db, portfolioTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

function formatItem(p: typeof portfolioTable.$inferSelect) {
  return {
    id: p.id, userId: p.userId, title: p.title, description: p.description,
    type: p.type, url: p.url, thumbnailUrl: p.thumbnailUrl,
    tags: p.tags ?? [], createdAt: p.createdAt.toISOString(),
  };
}

router.get("/portfolio", async (req, res): Promise<void> => {
  const userId = parseInt((req.query.userId as string) ?? "1", 10);
  const items = await db.select().from(portfolioTable).where(eq(portfolioTable.userId, userId));
  res.json(items.map(formatItem));
});

router.post("/portfolio", async (req, res): Promise<void> => {
  const { title, description, type, url, thumbnailUrl, tags } = req.body;
  if (!title || !type) { res.status(400).json({ error: "title and type are required" }); return; }

  const [item] = await db.insert(portfolioTable).values({
    userId: 1, title, description: description ?? null, type,
    url: url ?? null, thumbnailUrl: thumbnailUrl ?? null, tags: tags ?? [],
  }).returning();
  res.status(201).json(formatItem(item));
});

router.patch("/portfolio/:itemId", async (req, res): Promise<void> => {
  const itemId = parseInt(Array.isArray(req.params.itemId) ? req.params.itemId[0] : req.params.itemId, 10);
  const { title, description, url, thumbnailUrl, tags } = req.body;
  const updateData: Partial<typeof portfolioTable.$inferInsert> = {};
  if (title !== undefined) updateData.title = title;
  if (description !== undefined) updateData.description = description;
  if (url !== undefined) updateData.url = url;
  if (thumbnailUrl !== undefined) updateData.thumbnailUrl = thumbnailUrl;
  if (tags !== undefined) updateData.tags = tags;

  const [item] = await db.update(portfolioTable).set(updateData).where(eq(portfolioTable.id, itemId)).returning();
  if (!item) { res.status(404).json({ error: "Not found" }); return; }
  res.json(formatItem(item));
});

router.delete("/portfolio/:itemId", async (req, res): Promise<void> => {
  const itemId = parseInt(Array.isArray(req.params.itemId) ? req.params.itemId[0] : req.params.itemId, 10);
  await db.delete(portfolioTable).where(eq(portfolioTable.id, itemId));
  res.sendStatus(204);
});

export default router;

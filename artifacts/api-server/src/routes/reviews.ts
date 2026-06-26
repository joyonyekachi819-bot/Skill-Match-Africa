import { Router, type IRouter } from "express";
import { db, reviewsTable, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

async function formatReview(r: typeof reviewsTable.$inferSelect) {
  const [reviewer] = await db.select().from(usersTable).where(eq(usersTable.id, r.reviewerId));
  return {
    id: r.id, reviewerId: r.reviewerId,
    reviewerName: reviewer?.fullName ?? "Unknown",
    reviewerAvatar: reviewer?.avatarUrl ?? null,
    revieweeId: r.revieweeId,
    comment: r.comment,
    overallRating: r.overallRating,
    communicationRating: r.communicationRating,
    professionalismRating: r.professionalismRating,
    qualityRating: r.qualityRating,
    timelinessRating: r.timelinessRating,
    createdAt: r.createdAt.toISOString(),
  };
}

router.get("/reviews", async (req, res): Promise<void> => {
  const userId = parseInt((req.query.userId as string) ?? "1", 10);
  const reviews = await db.select().from(reviewsTable).where(eq(reviewsTable.revieweeId, userId));
  const formatted = await Promise.all(reviews.map(formatReview));
  res.json(formatted);
});

router.post("/reviews", async (req, res): Promise<void> => {
  const { revieweeId, comment, overallRating, communicationRating, professionalismRating, qualityRating, timelinessRating } = req.body;
  if (!revieweeId || !overallRating) { res.status(400).json({ error: "revieweeId and overallRating required" }); return; }

  const [review] = await db.insert(reviewsTable).values({
    reviewerId: 1, revieweeId: parseInt(revieweeId, 10), comment: comment ?? null,
    overallRating, communicationRating, professionalismRating, qualityRating, timelinessRating,
  }).returning();
  res.status(201).json(await formatReview(review));
});

export default router;

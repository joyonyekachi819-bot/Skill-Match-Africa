import { Router, type IRouter } from "express";
import { db, badgesTable, userBadgesTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

router.get("/badges", async (_req, res): Promise<void> => {
  const badges = await db.select().from(badgesTable);
  res.json(badges.map(b => ({
    id: b.id, name: b.name, description: b.description, icon: b.icon, criteria: b.criteria, tier: b.tier,
  })));
});

router.get("/badges/user/:userId", async (req, res): Promise<void> => {
  const userId = parseInt(Array.isArray(req.params.userId) ? req.params.userId[0] : req.params.userId, 10);
  const userBadges = await db.select().from(userBadgesTable).where(eq(userBadgesTable.userId, userId));

  const formatted = await Promise.all(userBadges.map(async ub => {
    const [badge] = await db.select().from(badgesTable).where(eq(badgesTable.id, ub.badgeId));
    return {
      badgeId: ub.badgeId,
      name: badge?.name ?? "Unknown",
      description: badge?.description ?? "",
      icon: badge?.icon ?? "⭐",
      tier: badge?.tier ?? "bronze",
      earnedAt: ub.earnedAt.toISOString(),
    };
  }));
  res.json(formatted);
});

export default router;

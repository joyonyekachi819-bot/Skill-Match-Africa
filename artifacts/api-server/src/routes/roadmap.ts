import { Router, type IRouter } from "express";
import { db, careerRoadmapsTable, roadmapMilestonesTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

async function formatRoadmap(roadmap: typeof careerRoadmapsTable.$inferSelect) {
  const milestones = await db.select().from(roadmapMilestonesTable)
    .where(eq(roadmapMilestonesTable.roadmapId, roadmap.id))
    .orderBy(roadmapMilestonesTable.order);

  return {
    userId: roadmap.userId,
    currentLevel: roadmap.currentLevel,
    goalTitle: roadmap.goalTitle,
    goalDescription: roadmap.goalDescription,
    overallProgress: roadmap.overallProgress,
    milestones: milestones.map(m => ({
      id: m.id, title: m.title, description: m.description, order: m.order,
      status: m.status, completedAt: m.completedAt?.toISOString() ?? null,
      linkedCourseId: m.linkedCourseId,
    })),
    updatedAt: roadmap.updatedAt.toISOString(),
  };
}

router.get("/roadmap/:userId", async (req, res): Promise<void> => {
  const userId = parseInt(Array.isArray(req.params.userId) ? req.params.userId[0] : req.params.userId, 10);

  let [roadmap] = await db.select().from(careerRoadmapsTable).where(eq(careerRoadmapsTable.userId, userId));

  if (!roadmap) {
    [roadmap] = await db.insert(careerRoadmapsTable).values({
      userId, currentLevel: "beginner", goalTitle: "Become a Professional",
    }).returning();

    const defaultMilestones = [
      { title: "Create Your Profile", description: "Set up your professional profile and add your skills", order: 1, status: "completed" as const },
      { title: "Learn Core Skills", description: "Complete foundational courses in your area", order: 2, status: "in_progress" as const },
      { title: "Build Your Portfolio", description: "Showcase at least 3 completed projects", order: 3, status: "locked" as const },
      { title: "Get Your First Opportunity", description: "Apply and land your first internship or freelance job", order: 4, status: "locked" as const },
      { title: "Gain Experience", description: "Complete 5+ projects and earn reviews", order: 5, status: "locked" as const },
      { title: "Build Your Network", description: "Connect with 10+ professionals in your field", order: 6, status: "locked" as const },
      { title: "Earn Certifications", description: "Get certified in your key skills", order: 7, status: "locked" as const },
      { title: "Become a Verified Professional", description: "Get verified status on the platform", order: 8, status: "locked" as const },
    ];

    for (const milestone of defaultMilestones) {
      await db.insert(roadmapMilestonesTable).values({ roadmapId: roadmap.id, ...milestone });
    }
  }

  res.json(await formatRoadmap(roadmap));
});

router.patch("/roadmap/:userId", async (req, res): Promise<void> => {
  const userId = parseInt(Array.isArray(req.params.userId) ? req.params.userId[0] : req.params.userId, 10);
  const { goalTitle, goalDescription, currentLevel } = req.body;

  const updateData: Partial<typeof careerRoadmapsTable.$inferInsert> = {};
  if (goalTitle !== undefined) updateData.goalTitle = goalTitle;
  if (goalDescription !== undefined) updateData.goalDescription = goalDescription;
  if (currentLevel !== undefined) updateData.currentLevel = currentLevel;

  const [roadmap] = await db.update(careerRoadmapsTable).set(updateData)
    .where(eq(careerRoadmapsTable.userId, userId)).returning();
  if (!roadmap) { res.status(404).json({ error: "Roadmap not found" }); return; }
  res.json(await formatRoadmap(roadmap));
});

export default router;

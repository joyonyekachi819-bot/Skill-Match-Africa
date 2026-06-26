import { Router, type IRouter } from "express";
import { db, usersTable, userSkillsTable, reviewsTable, portfolioTable } from "@workspace/db";
import { eq, ilike, and, sql } from "drizzle-orm";

const router: IRouter = Router();

function formatUser(user: typeof usersTable.$inferSelect, avgRating: number | null, totalReviews: number) {
  return {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    phone: user.phone,
    country: user.country,
    location: user.location,
    accountType: user.accountType,
    avatarUrl: user.avatarUrl,
    bio: user.bio,
    isVerified: user.isVerified,
    isAvailable: user.isAvailable,
    skillScore: user.skillScore,
    profileCompletion: user.profileCompletion,
    avgRating,
    totalReviews,
    createdAt: user.createdAt.toISOString(),
  };
}

router.get("/users", async (req, res): Promise<void> => {
  const { search, country, available, page = "1", limit = "20" } = req.query as Record<string, string>;
  const pageNum = parseInt(page, 10);
  const limitNum = parseInt(limit, 10);
  const offset = (pageNum - 1) * limitNum;

  const conditions = [];
  if (search) conditions.push(ilike(usersTable.fullName, `%${search}%`));
  if (country) conditions.push(eq(usersTable.country, country));
  if (available === "true") conditions.push(eq(usersTable.isAvailable, true));

  const query = db.select().from(usersTable);
  const users = await (conditions.length > 0
    ? query.where(and(...conditions))
    : query
  ).limit(limitNum).offset(offset);

  const totalResult = await db.select({ count: sql<number>`count(*)` }).from(usersTable);
  const total = Number(totalResult[0].count);

  const formatted = users.map(u => formatUser(u, null, 0));
  res.json({ users: formatted, total, page: pageNum, limit: limitNum });
});

router.get("/users/:userId", async (req, res): Promise<void> => {
  const userId = parseInt(Array.isArray(req.params.userId) ? req.params.userId[0] : req.params.userId, 10);
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId));
  if (!user) { res.status(404).json({ error: "User not found" }); return; }

  const skills = await db.select().from(userSkillsTable).where(eq(userSkillsTable.userId, userId));
  const portfolio = await db.select().from(portfolioTable).where(eq(portfolioTable.userId, userId));
  const reviews = await db.select().from(reviewsTable).where(eq(reviewsTable.revieweeId, userId));
  const avgRating = reviews.length > 0 ? reviews.reduce((sum, r) => sum + r.overallRating, 0) / reviews.length : null;

  res.json({
    ...formatUser(user, avgRating, reviews.length),
    languages: user.languages ?? [],
    experience: user.experience ?? [],
    education: user.education ?? [],
    certifications: user.certifications ?? [],
    skills: skills.map(s => ({ id: s.id, name: s.name, category: s.category, level: s.level })),
    portfolio: portfolio.map(p => ({
      id: p.id, userId: p.userId, title: p.title, description: p.description,
      type: p.type, url: p.url, thumbnailUrl: p.thumbnailUrl,
      tags: p.tags ?? [], createdAt: p.createdAt.toISOString(),
    })),
  });
});

router.patch("/users/:userId/profile", async (req, res): Promise<void> => {
  const userId = parseInt(Array.isArray(req.params.userId) ? req.params.userId[0] : req.params.userId, 10);
  const { fullName, bio, location, phone, avatarUrl, languages, isAvailable, experience, education, certifications } = req.body;

  const updateData: Partial<typeof usersTable.$inferInsert> = {};
  if (fullName !== undefined) updateData.fullName = fullName;
  if (bio !== undefined) updateData.bio = bio;
  if (location !== undefined) updateData.location = location;
  if (phone !== undefined) updateData.phone = phone;
  if (avatarUrl !== undefined) updateData.avatarUrl = avatarUrl;
  if (languages !== undefined) updateData.languages = languages;
  if (isAvailable !== undefined) updateData.isAvailable = isAvailable;
  if (experience !== undefined) updateData.experience = experience;
  if (education !== undefined) updateData.education = education;
  if (certifications !== undefined) updateData.certifications = certifications;

  const [updated] = await db.update(usersTable).set(updateData).where(eq(usersTable.id, userId)).returning();
  if (!updated) { res.status(404).json({ error: "User not found" }); return; }

  const skills = await db.select().from(userSkillsTable).where(eq(userSkillsTable.userId, userId));
  const portfolio = await db.select().from(portfolioTable).where(eq(portfolioTable.userId, userId));
  const reviews = await db.select().from(reviewsTable).where(eq(reviewsTable.revieweeId, userId));
  const avgRating = reviews.length > 0 ? reviews.reduce((sum, r) => sum + r.overallRating, 0) / reviews.length : null;

  res.json({
    ...formatUser(updated, avgRating, reviews.length),
    languages: updated.languages ?? [],
    experience: updated.experience ?? [],
    education: updated.education ?? [],
    certifications: updated.certifications ?? [],
    skills: skills.map(s => ({ id: s.id, name: s.name, category: s.category, level: s.level })),
    portfolio: portfolio.map(p => ({
      id: p.id, userId: p.userId, title: p.title, description: p.description,
      type: p.type, url: p.url, thumbnailUrl: p.thumbnailUrl,
      tags: p.tags ?? [], createdAt: p.createdAt.toISOString(),
    })),
  });
});

router.get("/users/:userId/skills", async (req, res): Promise<void> => {
  const userId = parseInt(Array.isArray(req.params.userId) ? req.params.userId[0] : req.params.userId, 10);
  const skills = await db.select().from(userSkillsTable).where(eq(userSkillsTable.userId, userId));
  res.json(skills.map(s => ({ id: s.id, name: s.name, category: s.category, level: s.level })));
});

router.post("/users/:userId/skills", async (req, res): Promise<void> => {
  const userId = parseInt(Array.isArray(req.params.userId) ? req.params.userId[0] : req.params.userId, 10);
  const { name, category = "Other", level = "beginner" } = req.body;
  if (!name) { res.status(400).json({ error: "name is required" }); return; }

  const [skill] = await db.insert(userSkillsTable).values({ userId, name, category, level }).returning();
  res.status(201).json({ id: skill.id, name: skill.name, category: skill.category, level: skill.level });
});

router.delete("/users/:userId/skills/:skillId", async (req, res): Promise<void> => {
  const skillId = parseInt(Array.isArray(req.params.skillId) ? req.params.skillId[0] : req.params.skillId, 10);
  await db.delete(userSkillsTable).where(eq(userSkillsTable.id, skillId));
  res.sendStatus(204);
});

router.get("/passport/:userId", async (req, res): Promise<void> => {
  const userId = parseInt(Array.isArray(req.params.userId) ? req.params.userId[0] : req.params.userId, 10);
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId));
  if (!user) { res.status(404).json({ error: "User not found" }); return; }

  const skills = await db.select().from(userSkillsTable).where(eq(userSkillsTable.userId, userId));
  const reviews = await db.select().from(reviewsTable).where(eq(reviewsTable.revieweeId, userId));
  const avgRating = reviews.length > 0 ? reviews.reduce((sum, r) => sum + r.overallRating, 0) / reviews.length : null;

  res.json({
    userId: user.id,
    fullName: user.fullName,
    avatarUrl: user.avatarUrl,
    country: user.country,
    skillScore: user.skillScore,
    isVerified: user.isVerified,
    skills: skills.map(s => ({ id: s.id, name: s.name, category: s.category, level: s.level })),
    badges: [],
    certifications: user.certifications ?? [],
    totalProjectsCompleted: reviews.length,
    totalReviews: reviews.length,
    avgRating,
    generatedAt: new Date().toISOString(),
  });
});

export default router;

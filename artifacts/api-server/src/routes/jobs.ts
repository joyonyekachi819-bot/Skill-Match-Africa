import { Router, type IRouter } from "express";
import { db, jobsTable, usersTable, savedJobsTable } from "@workspace/db";
import { eq, and, ilike, sql } from "drizzle-orm";

const router: IRouter = Router();

async function formatJob(job: typeof jobsTable.$inferSelect, currentUserId?: number) {
  const [poster] = await db.select().from(usersTable).where(eq(usersTable.id, job.postedById));
  let isSaved = false;
  if (currentUserId) {
    const saved = await db.select().from(savedJobsTable).where(
      and(eq(savedJobsTable.userId, currentUserId), eq(savedJobsTable.jobId, job.id))
    );
    isSaved = saved.length > 0;
  }
  return {
    id: job.id,
    title: job.title,
    description: job.description,
    type: job.type,
    requiredSkills: job.requiredSkills ?? [],
    budget: job.budget,
    country: job.country,
    location: job.location,
    isRemote: job.isRemote,
    deadline: job.deadline,
    status: job.status,
    applicationsCount: job.applicationsCount,
    postedById: job.postedById,
    postedByName: poster?.fullName ?? "Unknown",
    postedByAvatar: poster?.avatarUrl ?? null,
    isSaved,
    createdAt: job.createdAt.toISOString(),
  };
}

router.get("/jobs/featured", async (req, res): Promise<void> => {
  const jobs = await db.select().from(jobsTable).where(eq(jobsTable.status, "active")).limit(6);
  const formatted = await Promise.all(jobs.map(j => formatJob(j)));
  res.json(formatted);
});

router.get("/jobs/saved", async (req, res): Promise<void> => {
  const userId = 1;
  const saved = await db.select().from(savedJobsTable).where(eq(savedJobsTable.userId, userId));
  const jobIds = saved.map(s => s.jobId);
  if (jobIds.length === 0) { res.json([]); return; }
  const jobs = await db.select().from(jobsTable).where(eq(jobsTable.status, "active"));
  const filtered = jobs.filter(j => jobIds.includes(j.id));
  const formatted = await Promise.all(filtered.map(j => formatJob(j, userId)));
  res.json(formatted);
});

router.get("/jobs", async (req, res): Promise<void> => {
  const { search, type, country, remote, page = "1", limit = "20" } = req.query as Record<string, string>;
  const pageNum = parseInt(page, 10);
  const limitNum = parseInt(limit, 10);
  const offset = (pageNum - 1) * limitNum;

  const conditions = [eq(jobsTable.status, "active")];
  if (search) conditions.push(ilike(jobsTable.title, `%${search}%`));
  if (type) conditions.push(eq(jobsTable.type, type as typeof jobsTable.$inferSelect.type));
  if (country) conditions.push(eq(jobsTable.country, country));
  if (remote === "true") conditions.push(eq(jobsTable.isRemote, true));

  const jobs = await db.select().from(jobsTable)
    .where(and(...conditions))
    .limit(limitNum).offset(offset);

  const totalResult = await db.select({ count: sql<number>`count(*)` }).from(jobsTable).where(and(...conditions));
  const total = Number(totalResult[0].count);

  const formatted = await Promise.all(jobs.map(j => formatJob(j, 1)));
  res.json({ jobs: formatted, total, page: pageNum, limit: limitNum });
});

router.post("/jobs", async (req, res): Promise<void> => {
  const { title, description, type, requiredSkills, budget, country, location, isRemote, deadline } = req.body;
  if (!title || !description || !type || !country || !deadline) {
    res.status(400).json({ error: "Missing required fields" });
    return;
  }
  const [job] = await db.insert(jobsTable).values({
    title, description, type, requiredSkills: requiredSkills ?? [],
    budget: budget ?? null, country, location: location ?? null,
    isRemote: isRemote ?? false, deadline, postedById: 1,
  }).returning();

  const formatted = await formatJob(job);
  res.status(201).json(formatted);
});

router.get("/jobs/:jobId", async (req, res): Promise<void> => {
  const jobId = parseInt(Array.isArray(req.params.jobId) ? req.params.jobId[0] : req.params.jobId, 10);
  const [job] = await db.select().from(jobsTable).where(eq(jobsTable.id, jobId));
  if (!job) { res.status(404).json({ error: "Job not found" }); return; }
  res.json(await formatJob(job, 1));
});

router.patch("/jobs/:jobId", async (req, res): Promise<void> => {
  const jobId = parseInt(Array.isArray(req.params.jobId) ? req.params.jobId[0] : req.params.jobId, 10);
  const { title, description, requiredSkills, budget, deadline, status } = req.body;
  const updateData: Partial<typeof jobsTable.$inferInsert> = {};
  if (title !== undefined) updateData.title = title;
  if (description !== undefined) updateData.description = description;
  if (requiredSkills !== undefined) updateData.requiredSkills = requiredSkills;
  if (budget !== undefined) updateData.budget = budget;
  if (deadline !== undefined) updateData.deadline = deadline;
  if (status !== undefined) updateData.status = status;

  const [job] = await db.update(jobsTable).set(updateData).where(eq(jobsTable.id, jobId)).returning();
  if (!job) { res.status(404).json({ error: "Job not found" }); return; }
  res.json(await formatJob(job, 1));
});

router.delete("/jobs/:jobId", async (req, res): Promise<void> => {
  const jobId = parseInt(Array.isArray(req.params.jobId) ? req.params.jobId[0] : req.params.jobId, 10);
  await db.delete(jobsTable).where(eq(jobsTable.id, jobId));
  res.sendStatus(204);
});

router.post("/jobs/:jobId/save", async (req, res): Promise<void> => {
  const jobId = parseInt(Array.isArray(req.params.jobId) ? req.params.jobId[0] : req.params.jobId, 10);
  const userId = 1;
  const { saved } = req.body;

  if (saved) {
    const existing = await db.select().from(savedJobsTable).where(
      and(eq(savedJobsTable.userId, userId), eq(savedJobsTable.jobId, jobId))
    );
    if (existing.length === 0) {
      await db.insert(savedJobsTable).values({ userId, jobId });
    }
  } else {
    await db.delete(savedJobsTable).where(
      and(eq(savedJobsTable.userId, userId), eq(savedJobsTable.jobId, jobId))
    );
  }
  res.json({ saved });
});

export default router;

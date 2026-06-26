import { Router, type IRouter } from "express";
import { db, applicationsTable, jobsTable, usersTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";

const router: IRouter = Router();

async function formatApplication(app: typeof applicationsTable.$inferSelect) {
  const [job] = await db.select().from(jobsTable).where(eq(jobsTable.id, app.jobId));
  const [applicant] = await db.select().from(usersTable).where(eq(usersTable.id, app.applicantId));
  return {
    id: app.id,
    jobId: app.jobId,
    jobTitle: job?.title ?? "Unknown",
    applicantId: app.applicantId,
    applicantName: applicant?.fullName ?? "Unknown",
    applicantAvatar: applicant?.avatarUrl ?? null,
    coverLetter: app.coverLetter,
    status: app.status,
    createdAt: app.createdAt.toISOString(),
  };
}

router.get("/applications", async (req, res): Promise<void> => {
  const { jobId, status } = req.query as Record<string, string>;
  const userId = 1;

  const conditions = [eq(applicationsTable.applicantId, userId)];
  if (jobId) conditions.push(eq(applicationsTable.jobId, parseInt(jobId, 10)));
  if (status) conditions.push(eq(applicationsTable.status, status as typeof applicationsTable.$inferSelect.status));

  const apps = await db.select().from(applicationsTable).where(and(...conditions));
  const formatted = await Promise.all(apps.map(a => formatApplication(a)));
  res.json(formatted);
});

router.post("/applications", async (req, res): Promise<void> => {
  const { jobId, coverLetter } = req.body;
  if (!jobId) { res.status(400).json({ error: "jobId is required" }); return; }

  const [app] = await db.insert(applicationsTable).values({
    jobId: parseInt(jobId, 10),
    applicantId: 1,
    coverLetter: coverLetter ?? null,
    status: "pending",
  }).returning();

  await db.update(jobsTable).set({
    applicationsCount: (await db.select().from(jobsTable).where(eq(jobsTable.id, parseInt(jobId, 10))))[0]?.applicationsCount + 1 ?? 1,
  }).where(eq(jobsTable.id, parseInt(jobId, 10)));

  res.status(201).json(await formatApplication(app));
});

router.get("/applications/:applicationId", async (req, res): Promise<void> => {
  const applicationId = parseInt(Array.isArray(req.params.applicationId) ? req.params.applicationId[0] : req.params.applicationId, 10);
  const [app] = await db.select().from(applicationsTable).where(eq(applicationsTable.id, applicationId));
  if (!app) { res.status(404).json({ error: "Application not found" }); return; }
  res.json(await formatApplication(app));
});

router.patch("/applications/:applicationId", async (req, res): Promise<void> => {
  const applicationId = parseInt(Array.isArray(req.params.applicationId) ? req.params.applicationId[0] : req.params.applicationId, 10);
  const { status } = req.body;
  const [app] = await db.update(applicationsTable).set({ status }).where(eq(applicationsTable.id, applicationId)).returning();
  if (!app) { res.status(404).json({ error: "Not found" }); return; }
  res.json(await formatApplication(app));
});

export default router;

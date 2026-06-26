import { Router, type IRouter } from "express";
import { db, coursesTable, enrollmentsTable } from "@workspace/db";
import { eq, and, ilike } from "drizzle-orm";

const router: IRouter = Router();

function formatCourse(c: typeof coursesTable.$inferSelect) {
  return {
    id: c.id, title: c.title, description: c.description, category: c.category,
    level: c.level, thumbnailUrl: c.thumbnailUrl, duration: c.duration,
    instructor: c.instructor, tags: c.tags ?? [],
    enrollmentCount: c.enrollmentCount, rating: c.rating, isFree: c.isFree,
    createdAt: c.createdAt.toISOString(),
  };
}

router.get("/courses/my-courses", async (_req, res): Promise<void> => {
  const userId = 1;
  const enrollments = await db.select().from(enrollmentsTable).where(eq(enrollmentsTable.userId, userId));
  const formatted = await Promise.all(enrollments.map(async e => {
    const [course] = await db.select().from(coursesTable).where(eq(coursesTable.id, e.courseId));
    return {
      id: e.id, userId: e.userId, courseId: e.courseId,
      courseTitle: course?.title ?? "Unknown",
      courseThumbnail: course?.thumbnailUrl ?? null,
      progress: e.progress,
      completedAt: e.completedAt?.toISOString() ?? null,
      enrolledAt: e.enrolledAt.toISOString(),
    };
  }));
  res.json(formatted);
});

router.get("/courses", async (req, res): Promise<void> => {
  const { category, search, level } = req.query as Record<string, string>;
  const conditions = [];
  if (category) conditions.push(eq(coursesTable.category, category));
  if (search) conditions.push(ilike(coursesTable.title, `%${search}%`));
  if (level) conditions.push(eq(coursesTable.level, level as typeof coursesTable.$inferSelect.level));

  const courses = await (conditions.length > 0
    ? db.select().from(coursesTable).where(and(...conditions))
    : db.select().from(coursesTable)
  );
  res.json(courses.map(formatCourse));
});

router.get("/courses/:courseId", async (req, res): Promise<void> => {
  const courseId = parseInt(Array.isArray(req.params.courseId) ? req.params.courseId[0] : req.params.courseId, 10);
  const [course] = await db.select().from(coursesTable).where(eq(coursesTable.id, courseId));
  if (!course) { res.status(404).json({ error: "Course not found" }); return; }
  res.json(formatCourse(course));
});

router.post("/courses/:courseId/enroll", async (req, res): Promise<void> => {
  const courseId = parseInt(Array.isArray(req.params.courseId) ? req.params.courseId[0] : req.params.courseId, 10);
  const userId = 1;

  const existing = await db.select().from(enrollmentsTable).where(
    and(eq(enrollmentsTable.userId, userId), eq(enrollmentsTable.courseId, courseId))
  );
  if (existing.length > 0) {
    const [course] = await db.select().from(coursesTable).where(eq(coursesTable.id, courseId));
    res.json({ id: existing[0].id, userId, courseId, courseTitle: course?.title ?? "", courseThumbnail: course?.thumbnailUrl ?? null, progress: existing[0].progress, completedAt: null, enrolledAt: existing[0].enrolledAt.toISOString() });
    return;
  }

  const [enrollment] = await db.insert(enrollmentsTable).values({ userId, courseId, progress: 0 }).returning();
  await db.update(coursesTable).set({ enrollmentCount: (await db.select().from(coursesTable).where(eq(coursesTable.id, courseId)))[0].enrollmentCount + 1 }).where(eq(coursesTable.id, courseId));

  const [course] = await db.select().from(coursesTable).where(eq(coursesTable.id, courseId));
  res.status(201).json({
    id: enrollment.id, userId: enrollment.userId, courseId: enrollment.courseId,
    courseTitle: course?.title ?? "", courseThumbnail: course?.thumbnailUrl ?? null,
    progress: enrollment.progress, completedAt: null, enrolledAt: enrollment.enrolledAt.toISOString(),
  });
});

router.patch("/courses/:courseId/progress", async (req, res): Promise<void> => {
  const courseId = parseInt(Array.isArray(req.params.courseId) ? req.params.courseId[0] : req.params.courseId, 10);
  const userId = 1;
  const { progress } = req.body;

  const completedAt = progress >= 100 ? new Date() : null;
  const [enrollment] = await db.update(enrollmentsTable).set({ progress, completedAt })
    .where(and(eq(enrollmentsTable.userId, userId), eq(enrollmentsTable.courseId, courseId))).returning();
  if (!enrollment) { res.status(404).json({ error: "Enrollment not found" }); return; }

  const [course] = await db.select().from(coursesTable).where(eq(coursesTable.id, courseId));
  res.json({
    id: enrollment.id, userId: enrollment.userId, courseId: enrollment.courseId,
    courseTitle: course?.title ?? "", courseThumbnail: course?.thumbnailUrl ?? null,
    progress: enrollment.progress, completedAt: enrollment.completedAt?.toISOString() ?? null,
    enrolledAt: enrollment.enrolledAt.toISOString(),
  });
});

export default router;

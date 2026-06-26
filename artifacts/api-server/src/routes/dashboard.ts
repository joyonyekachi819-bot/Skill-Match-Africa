import { Router, type IRouter } from "express";
import { db, applicationsTable, savedJobsTable, messagesTable, notificationsTable, enrollmentsTable, userBadgesTable, usersTable, jobsTable, coursesTable } from "@workspace/db";
import { eq, and, sql } from "drizzle-orm";

const router: IRouter = Router();

router.get("/dashboard/stats", async (_req, res): Promise<void> => {
  const userId = 1;

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId));
  const applications = await db.select().from(applicationsTable).where(eq(applicationsTable.applicantId, userId));
  const saved = await db.select().from(savedJobsTable).where(eq(savedJobsTable.userId, userId));
  const unreadMsgs = await db.select().from(messagesTable).where(and(eq(messagesTable.isRead, false)));
  const unreadNotifs = await db.select().from(notificationsTable).where(and(eq(notificationsTable.userId, userId), eq(notificationsTable.isRead, false)));
  const enrollments = await db.select().from(enrollmentsTable).where(eq(enrollmentsTable.userId, userId));
  const badges = await db.select().from(userBadgesTable).where(eq(userBadgesTable.userId, userId));

  const coursesCompleted = enrollments.filter(e => e.progress >= 100).length;

  const recentActivity = [
    { id: 1, type: "profile", description: "Welcome to SkillMatch Africa! Complete your profile to get started.", createdAt: new Date().toISOString() },
    { id: 2, type: "job", description: "New jobs matching your skills have been posted.", createdAt: new Date(Date.now() - 3600000).toISOString() },
    { id: 3, type: "course", description: "New courses available in your field.", createdAt: new Date(Date.now() - 7200000).toISOString() },
  ];

  res.json({
    profileCompletion: user?.profileCompletion ?? 0,
    jobsApplied: applications.length,
    savedJobs: saved.length,
    unreadMessages: unreadMsgs.length,
    unreadNotifications: unreadNotifs.length,
    skillScore: user?.skillScore ?? 0,
    coursesEnrolled: enrollments.length,
    coursesCompleted,
    badgesEarned: badges.length,
    recentActivity,
  });
});

router.get("/dashboard/recommended-jobs", async (_req, res): Promise<void> => {
  const jobs = await db.select().from(jobsTable).where(eq(jobsTable.status, "active")).limit(6);
  const formatted = await Promise.all(jobs.map(async j => {
    const [poster] = await db.select().from(usersTable).where(eq(usersTable.id, j.postedById));
    return {
      id: j.id, title: j.title, description: j.description, type: j.type,
      requiredSkills: j.requiredSkills ?? [], budget: j.budget, country: j.country,
      location: j.location, isRemote: j.isRemote, deadline: j.deadline, status: j.status,
      applicationsCount: j.applicationsCount, postedById: j.postedById,
      postedByName: poster?.fullName ?? "Unknown",
      postedByAvatar: poster?.avatarUrl ?? null,
      isSaved: false,
      createdAt: j.createdAt.toISOString(),
    };
  }));
  res.json(formatted);
});

router.get("/dashboard/recommended-courses", async (_req, res): Promise<void> => {
  const courses = await db.select().from(coursesTable).limit(6);
  res.json(courses.map(c => ({
    id: c.id, title: c.title, description: c.description, category: c.category,
    level: c.level, thumbnailUrl: c.thumbnailUrl, duration: c.duration,
    instructor: c.instructor, tags: c.tags ?? [],
    enrollmentCount: c.enrollmentCount, rating: c.rating, isFree: c.isFree,
    createdAt: c.createdAt.toISOString(),
  })));
});

router.get("/dashboard/platform-stats", async (_req, res): Promise<void> => {
  const totalUsersResult = await db.select({ count: sql<number>`count(*)` }).from(usersTable);
  const totalJobsResult = await db.select({ count: sql<number>`count(*)` }).from(jobsTable);
  const totalCoursesResult = await db.select({ count: sql<number>`count(*)` }).from(coursesTable);

  res.json({
    totalUsers: Number(totalUsersResult[0].count),
    totalJobs: Number(totalJobsResult[0].count),
    totalSkillProviders: Math.floor(Number(totalUsersResult[0].count) * 0.6),
    totalEmployers: Math.floor(Number(totalUsersResult[0].count) * 0.2),
    totalCourses: Number(totalCoursesResult[0].count),
    totalCountries: 12,
    successfulHires: Math.floor(Number(totalUsersResult[0].count) * 0.15),
  });
});

export default router;

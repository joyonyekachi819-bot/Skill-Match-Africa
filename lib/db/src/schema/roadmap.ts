import { pgTable, serial, integer, text, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const careerLevelEnum = pgEnum("career_level", ["beginner", "intermediate", "advanced", "expert"]);
export const milestoneStatusEnum = pgEnum("milestone_status", ["locked", "in_progress", "completed"]);

export const careerRoadmapsTable = pgTable("career_roadmaps", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().unique(),
  currentLevel: careerLevelEnum("current_level").notNull().default("beginner"),
  goalTitle: text("goal_title").notNull().default("Become a Professional"),
  goalDescription: text("goal_description"),
  overallProgress: integer("overall_progress").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const roadmapMilestonesTable = pgTable("roadmap_milestones", {
  id: serial("id").primaryKey(),
  roadmapId: integer("roadmap_id").notNull(),
  title: text("title").notNull(),
  description: text("description"),
  order: integer("order").notNull(),
  status: milestoneStatusEnum("status").notNull().default("locked"),
  completedAt: timestamp("completed_at", { withTimezone: true }),
  linkedCourseId: integer("linked_course_id"),
});

export const insertRoadmapSchema = createInsertSchema(careerRoadmapsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertRoadmap = z.infer<typeof insertRoadmapSchema>;
export type CareerRoadmap = typeof careerRoadmapsTable.$inferSelect;

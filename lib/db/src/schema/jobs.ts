import { pgTable, text, serial, integer, boolean, timestamp, date, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const jobTypeEnum = pgEnum("job_type", ["full_time", "freelance", "internship", "part_time", "remote", "volunteer"]);
export const jobStatusEnum = pgEnum("job_status", ["active", "closed", "draft"]);

export const jobsTable = pgTable("jobs", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  type: jobTypeEnum("type").notNull(),
  requiredSkills: text("required_skills").array().notNull().default([]),
  budget: text("budget"),
  country: text("country").notNull(),
  location: text("location"),
  isRemote: boolean("is_remote").notNull().default(false),
  deadline: date("deadline", { mode: "string" }).notNull(),
  status: jobStatusEnum("status").notNull().default("active"),
  applicationsCount: integer("applications_count").notNull().default(0),
  postedById: integer("posted_by_id").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const savedJobsTable = pgTable("saved_jobs", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  jobId: integer("job_id").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertJobSchema = createInsertSchema(jobsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertJob = z.infer<typeof insertJobSchema>;
export type Job = typeof jobsTable.$inferSelect;

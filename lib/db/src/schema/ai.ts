import { pgTable, serial, integer, text, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const aiRoleEnum = pgEnum("ai_role", ["user", "assistant"]);
export const aiContextEnum = pgEnum("ai_context", ["career_guidance", "job_recommendation", "cv_assistance", "interview_prep", "pricing_advice", "general"]);

export const aiChatMessagesTable = pgTable("ai_chat_messages", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  sessionId: text("session_id").notNull(),
  role: aiRoleEnum("role").notNull(),
  content: text("content").notNull(),
  context: aiContextEnum("context"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertAiChatSchema = createInsertSchema(aiChatMessagesTable).omit({ id: true, createdAt: true });
export type InsertAiChat = z.infer<typeof insertAiChatSchema>;
export type AiChatMessage = typeof aiChatMessagesTable.$inferSelect;

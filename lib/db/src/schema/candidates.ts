import { pgTable, text, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const candidatesTable = pgTable("candidates", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  jobTitle: text("job_title").notNull().default(""),
  yearsOfExperience: integer("years_of_experience").notNull().default(0),
  skills: text("skills").array().notNull().default([]),
  selfIntroduction: text("self_introduction").notNull().default(""),
  level: text("level", { enum: ["junior", "middle", "senior"] }).notNull().default("middle"),
  personalityType: text("personality_type", { enum: ["honest", "nervous", "overconfident", "quiet"] }).notNull().default("honest"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertCandidateSchema = createInsertSchema(candidatesTable).omit({
  createdAt: true,
  updatedAt: true,
});
export type InsertCandidate = z.infer<typeof insertCandidateSchema>;
export type Candidate = typeof candidatesTable.$inferSelect;

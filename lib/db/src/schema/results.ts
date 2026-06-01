import { pgTable, serial, integer, numeric, text, boolean, timestamp } from "drizzle-orm/pg-core";

export const resultsTable = pgTable("results", {
  id: serial("id").primaryKey(),
  examId: integer("exam_id").notNull(),
  studentId: integer("student_id").notNull(),
  attemptId: integer("attempt_id"),
  score: numeric("score").notNull().default("0"),
  totalMarks: numeric("total_marks").notNull().default("100"),
  percentage: numeric("percentage").notNull().default("0"),
  grade: text("grade"),
  rank: integer("rank"),
  isPassed: boolean("is_passed").notNull().default(false),
  publishedAt: timestamp("published_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export type Result = typeof resultsTable.$inferSelect;

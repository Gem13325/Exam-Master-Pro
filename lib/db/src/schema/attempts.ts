import { pgTable, serial, integer, text, numeric, jsonb, timestamp } from "drizzle-orm/pg-core";

export const attemptsTable = pgTable("attempts", {
  id: serial("id").primaryKey(),
  examId: integer("exam_id").notNull(),
  studentId: integer("student_id").notNull(),
  status: text("status").notNull().default("in_progress"),
  score: numeric("score"),
  answers: jsonb("answers").default("{}"),
  startedAt: timestamp("started_at").notNull().defaultNow(),
  submittedAt: timestamp("submitted_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const gradesTable = pgTable("grades", {
  id: serial("id").primaryKey(),
  attemptId: integer("attempt_id").notNull(),
  questionId: integer("question_id").notNull(),
  marksAwarded: numeric("marks_awarded").notNull().default("0"),
  feedback: text("feedback"),
  gradedBy: integer("graded_by"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type Attempt = typeof attemptsTable.$inferSelect;
export type Grade = typeof gradesTable.$inferSelect;

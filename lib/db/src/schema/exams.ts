import { pgTable, serial, text, integer, numeric, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const examsTable = pgTable("exams", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  titleTamil: text("title_tamil"),
  description: text("description"),
  subjectId: integer("subject_id"),
  classId: integer("class_id"),
  totalMarks: numeric("total_marks").notNull().default("100"),
  passingMarks: numeric("passing_marks").notNull().default("35"),
  durationMinutes: integer("duration_minutes").notNull().default(60),
  scheduledAt: timestamp("scheduled_at"),
  endsAt: timestamp("ends_at"),
  status: text("status").notNull().default("draft"),
  createdBy: integer("created_by"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertExamSchema = createInsertSchema(examsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertExam = z.infer<typeof insertExamSchema>;
export type Exam = typeof examsTable.$inferSelect;

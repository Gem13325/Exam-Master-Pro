import { pgTable, serial, integer, timestamp } from "drizzle-orm/pg-core";

export const assignmentsTable = pgTable("assignments", {
  id: serial("id").primaryKey(),
  examId: integer("exam_id").notNull(),
  studentId: integer("student_id").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type Assignment = typeof assignmentsTable.$inferSelect;

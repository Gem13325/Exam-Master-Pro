import { pgTable, serial, integer, text, timestamp } from "drizzle-orm/pg-core";

export const attendanceTable = pgTable("attendance", {
  id: serial("id").primaryKey(),
  examId: integer("exam_id").notNull(),
  studentId: integer("student_id").notNull(),
  status: text("status").notNull().default("present"),
  markedBy: integer("marked_by"),
  markedAt: timestamp("marked_at").notNull().defaultNow(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type Attendance = typeof attendanceTable.$inferSelect;

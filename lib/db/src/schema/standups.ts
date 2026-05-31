import { pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const standups = pgTable("standups", {
  id: serial("id").primaryKey(),
  rawNotes: text("raw_notes").notNull(),
  yesterday: text("yesterday").array().notNull().default([]),
  today: text("today").array().notNull().default([]),
  blockers: text("blockers").array().notNull().default([]),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const insertStandupSchema = createInsertSchema(standups).omit({
  id: true,
  createdAt: true,
});

export type Standup = typeof standups.$inferSelect;
export type InsertStandup = z.infer<typeof insertStandupSchema>;

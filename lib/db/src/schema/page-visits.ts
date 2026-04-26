import {
  pgTable,
  serial,
  integer,
  text,
  timestamp,
} from "drizzle-orm/pg-core";
import { usersTable } from "./users";

export const pageVisitsTable = pgTable("page_visits", {
  id: serial("id").primaryKey(),
  path: text("path").notNull(),
  userId: integer("user_id").references(() => usersTable.id, {
    onDelete: "set null",
  }),
  sessionId: text("session_id").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export type PageVisit = typeof pageVisitsTable.$inferSelect;
export type InsertPageVisit = typeof pageVisitsTable.$inferInsert;

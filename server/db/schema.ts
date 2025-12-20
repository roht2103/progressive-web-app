import {
  pgTable,
  text,
  timestamp,
  uuid,
  json,
} from "drizzle-orm/pg-core";

export const users=pgTable("users", {
  uuid: uuid("uuid").primaryKey().defaultRandom(),
  username: text("username").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  tasks: json("tasks").default("[]").notNull(),
});

export type User = typeof users.$inferSelect;
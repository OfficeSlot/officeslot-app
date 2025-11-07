import { sql } from "drizzle-orm";
import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { accounts } from "./accounts";

export const userRoles = ["admin", "member"] as const;
export const userStatuses = ["active", "inactive", "invited"] as const;

export const users = sqliteTable("users", {
   userId: text("user_id")
      .primaryKey()
      .$defaultFn(() => `usr_${crypto.randomUUID()}`),
   accountId: text("account_id")
      .notNull()
      .references(() => accounts.accountId, { onDelete: "cascade" }),
   email: text("email").notNull().unique(),
   fullName: text("full_name").notNull(),
   role: text("role", { enum: userRoles }).notNull().default("member"),
   status: text("status", { enum: userStatuses }).notNull().default("invited"),
   createdAt: integer("created_at", { mode: "timestamp" })
      .notNull()
      .default(sql`(unixepoch())`),
});

export type UserRole = (typeof userRoles)[number];
export type UserStatus = (typeof userStatuses)[number];

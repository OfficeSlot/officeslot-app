import { sql } from "drizzle-orm";
import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const accounts = sqliteTable("accounts", {
   accountId: text("account_id")
      .primaryKey()
      .$defaultFn(() => `acc_${crypto.randomUUID()}`),
   name: text("name").notNull(),
   domain: text("domain").notNull(),
   plan: text("plan").notNull().default("free"),
   seatLimit: integer("seat_limit").notNull().default(5),
   settings: text("settings", { mode: "json" })
      .$type<Record<string, unknown>>()
      .default({}),
   createdAt: integer("created_at", { mode: "timestamp" })
      .notNull()
      .default(sql`(unixepoch())`),
});

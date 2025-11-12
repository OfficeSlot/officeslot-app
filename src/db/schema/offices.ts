import { sql } from "drizzle-orm";
import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { accounts } from "./accounts";

export const offices = sqliteTable("offices", {
   officeId: text("office_id")
      .primaryKey()
      .$defaultFn(() => `ofc_${crypto.randomUUID()}`),
   accountId: text("account_id")
      .notNull()
      .references(() => accounts.accountId, { onDelete: "cascade" }),
   name: text("name").notNull(),
   address: text("address").notNull(),
   city: text("city").notNull(),
   country: text("country").notNull(),
   timezone: text("timezone").notNull(),
   createdAt: integer("created_at", { mode: "timestamp" })
      .notNull()
      .default(sql`(unixepoch())`),
});

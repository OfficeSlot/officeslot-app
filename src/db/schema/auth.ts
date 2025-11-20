import { integer, primaryKey, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { users } from "./users";

export const sessions = sqliteTable("sessions", {
   sessionToken: text("sessionToken").primaryKey(),
   userId: text("userId")
      .notNull()
      .references(() => users.userId, { onDelete: "cascade" }),
   expires: integer("expires", { mode: "timestamp" }).notNull(),
});

export const verificationTokens = sqliteTable(
   "verification_tokens",
   {
      identifier: text("identifier").notNull(),
      token: text("token").notNull(),
      expires: integer("expires", { mode: "timestamp" }).notNull(),
   },
   (table) => [primaryKey({ columns: [table.identifier, table.token] })]
);

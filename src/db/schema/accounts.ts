import { integer, jsonb, pgTable, text, timestamp } from "drizzle-orm/pg-core";

export const accounts = pgTable("accounts", {
   accountId: text("account_id")
      .primaryKey()
      .$defaultFn(() => `acc_${crypto.randomUUID()}`),
   name: text("name").notNull(),
   domain: text("domain").notNull(),
   plan: text("plan").notNull().default("free"),
   seatLimit: integer("seat_limit").notNull().default(5),
   ssoIdpEntityId: text("sso_idp_entity_id"),
   ssoUrl: text("sso_url"),
   ssoCertificate: text("sso_certificate"),
   ssoEnforced: integer("sso_enforced", { mode: "boolean" }).notNull().default(false),
   settings: jsonb("settings").$type<Record<string, unknown>>().default({}),
   createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
});

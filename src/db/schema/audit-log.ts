import { index, jsonb, pgTable, text, timestamp } from "drizzle-orm/pg-core";

export const auditActions = [
   "user_signed_in",
   "user_role_changed",
   "user_invited",
   "user_deactivated",
   "booking_created",
   "booking_cancelled",
   "booking_released",
   "account_settings_changed",
   "sso_settings_changed",
   "feature_flag_enabled",
] as const;

export type AuditAction = (typeof auditActions)[number];

export const auditLog = pgTable(
   "audit_log",
   {
      id: text("id")
         .primaryKey()
         .$defaultFn(() => `aud_${crypto.randomUUID()}`),
      accountId: text("account_id").notNull(),
      actorUserId: text("actor_user_id"),
      action: text("action", { enum: auditActions }).notNull(),
      targetType: text("target_type"),
      targetId: text("target_id"),
      metadata: jsonb("metadata").$type<Record<string, unknown>>().default({}),
      createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
   },
   (table) => [
      index("audit_log_account_id_idx").on(table.accountId),
      index("audit_log_created_at_idx").on(table.createdAt),
      index("audit_log_action_idx").on(table.action),
   ]
);

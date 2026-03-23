import { index, jsonb, pgTable, text, timestamp } from "drizzle-orm/pg-core";

export const eventNames = [
   "booking_created",
   "booking_cancelled",
   "check_in",
   "no_show",
   "floorplan_uploaded",
   "feature_enabled",
   "app_version",
   "recurring_series_created",
   "recurring_series_updated",
   "recurring_series_deleted",
   "occurrence_cancelled",
] as const;

export type EventName = (typeof eventNames)[number];

export const events = pgTable(
   "events",
   {
      eventId: text("event_id")
         .primaryKey()
         .$defaultFn(() => `evt_${crypto.randomUUID()}`),
      eventName: text("event_name", { enum: eventNames }).notNull(),
      accountId: text("account_id").notNull(),
      userId: text("user_id"),
      platform: text("platform", { enum: ["web", "mobile_web"] }).notNull(),
      properties: jsonb("properties").$type<Record<string, unknown>>().default({}),
      ts: timestamp("ts", { mode: "date" }).notNull().defaultNow(),
   },
   (table) => [
      index("events_account_id_idx").on(table.accountId),
      index("events_user_id_idx").on(table.userId),
      index("events_name_idx").on(table.eventName),
      index("events_platform_idx").on(table.platform),
      index("events_ts_idx").on(table.ts),
   ],
);

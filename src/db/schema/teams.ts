import { index, pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { accounts } from "./accounts";
import { floors } from "./offices";

export const teams = pgTable(
   "teams",
   {
      teamId: text("team_id")
         .primaryKey()
         .$defaultFn(() => `tem_${crypto.randomUUID()}`),
      accountId: text("account_id")
         .notNull()
         .references(() => accounts.accountId, { onDelete: "cascade" }),
      name: text("name").notNull(),
      createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
   },
   (table) => [index("teams_account_id_idx").on(table.accountId)],
);

export const zones = pgTable(
   "zones",
   {
      zoneId: text("zone_id")
         .primaryKey()
         .$defaultFn(() => `zon_${crypto.randomUUID()}`),
      floorId: text("floor_id")
         .notNull()
         .references(() => floors.floorId, { onDelete: "cascade" }),
      teamId: text("team_id")
         .references(() => teams.teamId, { onDelete: "set null" }),
      name: text("name").notNull(),
      createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
   },
   (table) => [index("zones_floor_id_idx").on(table.floorId), index("zones_team_id_idx").on(table.teamId)],
);

import { sql } from "drizzle-orm";
import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { accounts } from "./accounts";

export const offices = sqliteTable(
   "offices",
   {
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
   },
   (table) => [index("offices_account_id_idx").on(table.accountId)]
);

export const floors = sqliteTable(
   "floors",
   {
      floorId: text("floor_id")
         .primaryKey()
         .$defaultFn(() => `flr_${crypto.randomUUID()}`),
      officeId: text("office_id")
         .notNull()
         .references(() => offices.officeId, { onDelete: "cascade" }),
      name: text("name").notNull(),
      floorNumber: integer("floor_number").notNull(),
      mapUrl: text("map_url"),
      uploadedAt: integer("uploaded_at", { mode: "timestamp" }),
      uploadedBy: text("uploaded_by"),
      createdAt: integer("created_at", { mode: "timestamp" })
         .notNull()
         .default(sql`(unixepoch())`),
   },
   (table) => [index("floors_office_id_idx").on(table.officeId)]
);

export const deskStatuses = [
   "available",
   "unavailable",
   "maintenance",
] as const;

export const desks = sqliteTable(
   "desks",
   {
      deskId: text("desk_id")
         .primaryKey()
         .$defaultFn(() => `dsk_${crypto.randomUUID()}`),
      floorId: text("floor_id")
         .notNull()
         .references(() => floors.floorId, { onDelete: "cascade" }),
      name: text("name").notNull(),
      positionX: integer("position_x"),
      positionY: integer("position_y"),
      status: text("status", { enum: deskStatuses })
         .notNull()
         .default("available"),
      createdAt: integer("created_at", { mode: "timestamp" })
         .notNull()
         .default(sql`(unixepoch())`),
   },
   (table) => [index("desks_floor_id_idx").on(table.floorId)]
);

export type DeskStatus = (typeof deskStatuses)[number];

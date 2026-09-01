import { index, integer, pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { accounts } from "./accounts";
import { zones } from "./teams";

export const offices = pgTable(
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
      createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
   },
   (table) => [index("offices_account_id_idx").on(table.accountId)],
);

export const floors = pgTable(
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
      uploadedAt: timestamp("uploaded_at", { mode: "date" }),
      uploadedBy: text("uploaded_by"),
      createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
   },
   (table) => [index("floors_office_id_idx").on(table.officeId)],
);

export const deskStatuses = ["available", "unavailable", "maintenance"] as const;

export const desks = pgTable(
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
      status: text("status", { enum: deskStatuses }).notNull().default("available"),
      zoneId: text("zone_id").references(() => zones.zoneId, { onDelete: "set null" }),
      checkInToken: text("check_in_token")
         .notNull()
         .$defaultFn(() => crypto.randomUUID()),
      createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
   },
   (table) => [index("desks_floor_id_idx").on(table.floorId)],
);

export type DeskStatus = (typeof deskStatuses)[number];

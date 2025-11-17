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

export const floors = sqliteTable("floors", {
   floorId: text("floor_id")
      .primaryKey()
      .$defaultFn(() => `flr_${crypto.randomUUID()}`),
   officeId: text("office_id")
      .notNull()
      .references(() => offices.officeId, { onDelete: "cascade" }),
   name: text("name").notNull(),
   floorNumber: integer("floor_number").notNull(),
   mapUrl: text("map_url"),
   createdAt: integer("created_at", { mode: "timestamp" })
      .notNull()
      .default(sql`(unixepoch())`),
});

export const deskStatuses = [
   "available",
   "unavailable",
   "maintenance",
] as const;

export const desks = sqliteTable("desks", {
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
});

export type DeskStatus = (typeof deskStatuses)[number];

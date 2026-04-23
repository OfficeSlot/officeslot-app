import { index, pgTable, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { offices } from "./offices";
import { users } from "./users";

export const parkingSpaceTypes = ["standard", "accessible"] as const;

export const parkingSpaces = pgTable(
   "parking_spaces",
   {
      parkingSpaceId: text("parking_space_id")
         .primaryKey()
         .$defaultFn(() => `prk_${crypto.randomUUID()}`),
      officeId: text("office_id")
         .notNull()
         .references(() => offices.officeId, { onDelete: "cascade" }),
      label: text("label").notNull(),
      type: text("type", { enum: parkingSpaceTypes }).notNull().default("standard"),
      createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
   },
   (table) => [index("parking_spaces_office_id_idx").on(table.officeId)],
);

export const parkingSpacesRelations = relations(parkingSpaces, ({ one, many }) => ({
   office: one(offices, {
      fields: [parkingSpaces.officeId],
      references: [offices.officeId],
   }),
   bookings: many(parkingBookings),
}));

export const parkingBookings = pgTable(
   "parking_bookings",
   {
      parkingBookingId: text("parking_booking_id")
         .primaryKey()
         .$defaultFn(() => `pbk_${crypto.randomUUID()}`),
      parkingSpaceId: text("parking_space_id")
         .notNull()
         .references(() => parkingSpaces.parkingSpaceId, { onDelete: "cascade" }),
      userId: text("user_id")
         .notNull()
         .references(() => users.userId, { onDelete: "cascade" }),
      date: timestamp("date", { mode: "date" }).notNull(),
      createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
   },
   (table) => [
      index("parking_bookings_space_id_idx").on(table.parkingSpaceId),
      index("parking_bookings_user_id_idx").on(table.userId),
      index("parking_bookings_date_idx").on(table.date),
      uniqueIndex("parking_bookings_space_date_unique").on(table.parkingSpaceId, table.date),
   ],
);

export const parkingBookingsRelations = relations(parkingBookings, ({ one }) => ({
   parkingSpace: one(parkingSpaces, {
      fields: [parkingBookings.parkingSpaceId],
      references: [parkingSpaces.parkingSpaceId],
   }),
   user: one(users, {
      fields: [parkingBookings.userId],
      references: [users.userId],
   }),
}));

export type ParkingSpaceType = (typeof parkingSpaceTypes)[number];

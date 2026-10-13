import { index, integer, pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { floors } from "./offices";
import { users } from "./users";

export const rooms = pgTable(
   "rooms",
   {
      roomId: text("room_id")
         .primaryKey()
         .$defaultFn(() => `rm_${crypto.randomUUID()}`),
      floorId: text("floor_id")
         .notNull()
         .references(() => floors.floorId, { onDelete: "cascade" }),
      name: text("name").notNull(),
      capacity: integer("capacity").notNull(),
      createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
   },
   (table) => [index("rooms_floor_id_idx").on(table.floorId)],
);

export const roomBookings = pgTable(
   "room_bookings",
   {
      bookingId: text("booking_id")
         .primaryKey()
         .$defaultFn(() => `rbk_${crypto.randomUUID()}`),
      roomId: text("room_id")
         .notNull()
         .references(() => rooms.roomId, { onDelete: "cascade" }),
      userId: text("user_id")
         .notNull()
         .references(() => users.userId, { onDelete: "cascade" }),
      startTime: timestamp("start_time", { mode: "date" }).notNull(),
      endTime: timestamp("end_time", { mode: "date" }).notNull(),
      outlookEventId: text("outlook_event_id"),
      createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
   },
   (table) => [
      index("room_bookings_room_id_idx").on(table.roomId),
      index("room_bookings_user_id_idx").on(table.userId),
   ],
);

export const outlookEventSync = pgTable(
   "outlook_event_sync",
   {
      syncId: text("sync_id")
         .primaryKey()
         .$defaultFn(() => `osync_${crypto.randomUUID()}`),
      bookingId: text("booking_id")
         .notNull()
         .references(() => roomBookings.bookingId, { onDelete: "cascade" }),
      outlookEventId: text("outlook_event_id").notNull(),
      etag: text("etag"),
      lastSyncedAt: timestamp("last_synced_at", { mode: "date" }).notNull().defaultNow(),
   },
   (table) => [
      index("outlook_event_sync_booking_id_idx").on(table.bookingId),
      index("outlook_event_sync_outlook_event_id_idx").on(table.outlookEventId),
   ],
);

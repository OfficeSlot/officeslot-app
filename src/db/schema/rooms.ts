import { sql } from "drizzle-orm";
import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { floors } from "./offices";
import { users } from "./users";

export const rooms = sqliteTable(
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
      createdAt: integer("created_at", { mode: "timestamp" })
         .notNull()
         .default(sql`(unixepoch())`),
   },
   (table) => [index("rooms_floor_id_idx").on(table.floorId)]
);

export const roomBookings = sqliteTable(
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
      startTime: integer("start_time", { mode: "timestamp" }).notNull(),
      endTime: integer("end_time", { mode: "timestamp" }).notNull(),
      outlookEventId: text("outlook_event_id"),
      createdAt: integer("created_at", { mode: "timestamp" })
         .notNull()
         .default(sql`(unixepoch())`),
   },
   (table) => [
      index("room_bookings_room_id_idx").on(table.roomId),
      index("room_bookings_user_id_idx").on(table.userId),
   ]
);

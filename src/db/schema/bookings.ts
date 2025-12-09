import { sql } from "drizzle-orm";
import {
   index,
   integer,
   sqliteTable,
   text,
   uniqueIndex,
} from "drizzle-orm/sqlite-core";
import { desks } from "./offices";
import { users } from "./users";

export const bookings = sqliteTable(
   "bookings",
   {
      bookingId: text("booking_id")
         .primaryKey()
         .$defaultFn(() => `bkg_${crypto.randomUUID()}`),
      deskId: text("desk_id")
         .notNull()
         .references(() => desks.deskId, { onDelete: "cascade" }),
      userId: text("user_id")
         .notNull()
         .references(() => users.userId, { onDelete: "cascade" }),
      date: integer("date", { mode: "timestamp" }).notNull(),
      createdAt: integer("created_at", { mode: "timestamp" })
         .notNull()
         .default(sql`(unixepoch())`),
   },
   (table) => [
      index("bookings_desk_id_idx").on(table.deskId),
      index("bookings_user_id_idx").on(table.userId),
      index("bookings_date_idx").on(table.date),
      uniqueIndex("bookings_desk_date_unique").on(table.deskId, table.date),
   ]
);

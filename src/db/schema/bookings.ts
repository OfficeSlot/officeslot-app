import { index, pgTable, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import { desks } from "./offices";
import { users } from "./users";

export const bookings = pgTable(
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
      date: timestamp("date", { mode: "date" }).notNull(),
      status: text("status", { enum: ["active", "released"] }).notNull().default("active"),
      checkedInAt: timestamp("checked_in_at", { mode: "date" }),
      createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
   },
   (table) => [
      index("bookings_desk_id_idx").on(table.deskId),
      index("bookings_user_id_idx").on(table.userId),
      index("bookings_date_idx").on(table.date),
      index("bookings_desk_date_idx").on(table.deskId, table.date),
      uniqueIndex("bookings_desk_date_unique").on(table.deskId, table.date),
   ],
);

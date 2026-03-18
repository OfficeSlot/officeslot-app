import { index, pgTable, text, timestamp, integer } from "drizzle-orm/pg-core";
import { desks } from "./offices";
import { users } from "./users";

export const recurringBookings = pgTable(
   "recurring_bookings",
   {
      seriesId: text("series_id")
         .primaryKey()
         .$defaultFn(() => `rbs_${crypto.randomUUID()}`),
      deskId: text("desk_id")
         .notNull()
         .references(() => desks.deskId, { onDelete: "cascade" }),
      userId: text("user_id")
         .notNull()
         .references(() => users.userId, { onDelete: "cascade" }),
      weekday: integer("weekday").notNull(),
      startTime: text("start_time").notNull(),
      endTime: text("end_time").notNull(),
      startDate: timestamp("start_date", { mode: "date" }).notNull(),
      endDate: timestamp("end_date", { mode: "date" }),
      createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
   },
   (table) => [
      index("recurring_bookings_desk_id_idx").on(table.deskId),
      index("recurring_bookings_user_id_idx").on(table.userId),
      index("recurring_bookings_start_date_idx").on(table.startDate),
   ],
);

export const cancelledOccurrences = pgTable(
   "cancelled_occurrences",
   {
      cancellationId: text("cancellation_id")
         .primaryKey()
         .$defaultFn(() => `cnc_${crypto.randomUUID()}`),
      seriesId: text("series_id")
         .notNull()
         .references(() => recurringBookings.seriesId, { onDelete: "cascade" }),
      date: timestamp("date", { mode: "date" }).notNull(),
      createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
   },
   (table) => [
      index("cancelled_occurrences_series_id_idx").on(table.seriesId),
      index("cancelled_occurrences_date_idx").on(table.date),
   ],
);

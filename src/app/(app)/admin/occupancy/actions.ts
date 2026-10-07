"use server";

import { and, between, count, eq, sql } from "drizzle-orm";
import { db } from "@/db/client";
import { bookings, desks, floors } from "@/db/schema";

export async function getOccupancyData(officeId: string, startDate: string, endDate: string) {
   const start = new Date(startDate);
   const end = new Date(endDate);

   const daysDiff = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
   if (daysDiff > 90) {
      throw new Error("Date range cannot exceed 90 days");
   }

   const byFloorRaw = await db
      .select({
         floorId: floors.floorId,
         floorName: floors.name,
         bookedDesks: count(bookings.bookingId),
      })
      .from(floors)
      .leftJoin(desks, eq(desks.floorId, floors.floorId))
      .leftJoin(
         bookings,
         and(eq(bookings.deskId, desks.deskId), between(bookings.date, start, end)),
      )
      .where(eq(floors.officeId, officeId))
      .groupBy(floors.floorId, floors.name);

   const totalDesksByFloor = await db
      .select({
         floorId: floors.floorId,
         totalDesks: count(desks.deskId),
      })
      .from(floors)
      .leftJoin(desks, eq(desks.floorId, floors.floorId))
      .where(eq(floors.officeId, officeId))
      .groupBy(floors.floorId);

   const byFloor = byFloorRaw.map((floor) => {
      const totalDesks = totalDesksByFloor.find((t) => t.floorId === floor.floorId)?.totalDesks || 0;
      const occupancyRate = totalDesks > 0 ? Math.round((floor.bookedDesks / totalDesks) * 100) : 0;
      return {
         floor: floor.floorName,
         bookedDesks: floor.bookedDesks,
         totalDesks,
         occupancyRate,
      };
   });

   const weekdays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

   const byWeekdayRaw = await db
      .select({
         weekday: sql<number>`EXTRACT(DOW FROM ${bookings.date})`.mapWith(Number).as("weekday"),
         bookedDesks: count(bookings.bookingId),
      })
      .from(bookings)
      .innerJoin(desks, eq(desks.deskId, bookings.deskId))
      .innerJoin(floors, eq(floors.floorId, desks.floorId))
      .where(and(eq(floors.officeId, officeId), between(bookings.date, start, end)))
      .groupBy(sql`EXTRACT(DOW FROM ${bookings.date})`);

   const totalDesksInOffice = totalDesksByFloor.reduce((sum, floor) => sum + floor.totalDesks, 0);

   const byWeekday = weekdays.map((day, idx) => {
      const dayOfWeek = idx === 6 ? 0 : idx + 1;
      const data = byWeekdayRaw.find((row) => row.weekday === dayOfWeek);
      const bookedDesks = data?.bookedDesks || 0;
      const occupancyRate =
         totalDesksInOffice > 0 ? Math.round((bookedDesks / totalDesksInOffice) * 100) : 0;
      return {
         weekday: day,
         bookedDesks,
         totalDesks: totalDesksInOffice,
         occupancyRate,
      };
   });

   return { byFloor, byWeekday };
}

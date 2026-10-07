import { and, eq, gte, lte, inArray } from "drizzle-orm";
import { db } from "../client";
import { recurringBookings, cancelledOccurrences, desks, floors, offices } from "../schema";
import { track } from "@/lib/analytics";

export async function getRecurringSeries(seriesId: string) {
   const result = await db
      .select()
      .from(recurringBookings)
      .where(eq(recurringBookings.seriesId, seriesId))
      .limit(1);
   return result[0];
}

export async function getUserRecurringSeries(userId: string) {
   return db.select().from(recurringBookings).where(eq(recurringBookings.userId, userId));
}

export async function getUserRecurringSeriesWithDesks(userId: string) {
   return db
      .select({
         seriesId: recurringBookings.seriesId,
         weekday: recurringBookings.weekday,
         startTime: recurringBookings.startTime,
         endTime: recurringBookings.endTime,
         startDate: recurringBookings.startDate,
         endDate: recurringBookings.endDate,
         deskName: desks.name,
         floorName: floors.name,
         officeName: offices.name,
      })
      .from(recurringBookings)
      .innerJoin(desks, eq(recurringBookings.deskId, desks.deskId))
      .innerJoin(floors, eq(desks.floorId, floors.floorId))
      .innerJoin(offices, eq(floors.officeId, offices.officeId))
      .where(eq(recurringBookings.userId, userId))
      .orderBy(recurringBookings.weekday, recurringBookings.startTime);
}

export async function createRecurringSeries(data: {
   deskId: string;
   userId: string;
   weekday: number;
   startTime: string;
   endTime: string;
   startDate: Date;
   endDate?: Date;
   accountId: string;
   platform: "web" | "mobile_web";
}) {
   const result = await db
      .insert(recurringBookings)
      .values({
         deskId: data.deskId,
         userId: data.userId,
         weekday: data.weekday,
         startTime: data.startTime,
         endTime: data.endTime,
         startDate: data.startDate,
         endDate: data.endDate,
      })
      .returning();
   const series = result[0];

   await track("recurring_series_created", {
      accountId: data.accountId,
      userId: data.userId,
      platform: data.platform,
      properties: {
         seriesId: series.seriesId,
         deskId: data.deskId,
         weekday: data.weekday,
         startDate: data.startDate.toISOString(),
      },
   });

   return series;
}

export async function updateRecurringSeries(
   seriesId: string,
   data: {
      weekday?: number;
      startTime?: string;
      endTime?: string;
   },
   accountId: string,
   userId: string,
   platform: "web" | "mobile_web",
) {
   const result = await db
      .update(recurringBookings)
      .set(data)
      .where(eq(recurringBookings.seriesId, seriesId))
      .returning();

   await track("recurring_series_updated", {
      accountId,
      userId,
      platform,
      properties: { seriesId, ...data },
   });

   return result[0];
}

export async function deleteRecurringSeries(
   seriesId: string,
   accountId: string,
   userId: string,
   platform: "web" | "mobile_web",
) {
   await db.delete(recurringBookings).where(eq(recurringBookings.seriesId, seriesId));

   await track("recurring_series_deleted", {
      accountId,
      userId,
      platform,
      properties: { seriesId },
   });
}

export async function cancelOccurrence(
   seriesId: string,
   date: Date,
   accountId: string,
   userId: string,
   platform: "web" | "mobile_web",
) {
   const result = await db
      .insert(cancelledOccurrences)
      .values({
         seriesId,
         date,
      })
      .returning();

   await track("occurrence_cancelled", {
      accountId,
      userId,
      platform,
      properties: {
         seriesId,
         date: date.toISOString(),
      },
   });

   return result[0];
}

export async function getCancelledOccurrences(seriesId: string) {
   return db.select().from(cancelledOccurrences).where(eq(cancelledOccurrences.seriesId, seriesId));
}

export async function getCancelledOccurrencesInRange(seriesIds: string[], startDate: Date, endDate: Date) {
   if (seriesIds.length === 0) return [];
   return db
      .select()
      .from(cancelledOccurrences)
      .where(
         and(
            inArray(cancelledOccurrences.seriesId, seriesIds),
            gte(cancelledOccurrences.date, startDate),
            lte(cancelledOccurrences.date, endDate),
         ),
      );
}

export function generateOccurrences(
   series: {
      seriesId: string;
      deskId: string;
      userId: string;
      weekday: number;
      startTime: string;
      endTime: string;
      startDate: Date;
      endDate: Date | null;
   },
   rangeStart: Date,
   rangeEnd: Date,
   cancelledDates: Set<string>,
) {
   const occurrences: Array<{
      seriesId: string;
      deskId: string;
      userId: string;
      date: Date;
      startTime: string;
      endTime: string;
   }> = [];

   const effectiveStart = series.startDate > rangeStart ? series.startDate : rangeStart;
   const effectiveEnd = series.endDate && series.endDate < rangeEnd ? series.endDate : rangeEnd;

   const current = new Date(effectiveStart);
   current.setHours(0, 0, 0, 0);

   while (current <= effectiveEnd) {
      if (current.getDay() === series.weekday && current >= series.startDate) {
         const dateKey = current.toISOString().split("T")[0];
         if (!cancelledDates.has(dateKey)) {
            occurrences.push({
               seriesId: series.seriesId,
               deskId: series.deskId,
               userId: series.userId,
               date: new Date(current),
               startTime: series.startTime,
               endTime: series.endTime,
            });
         }
      }
      current.setDate(current.getDate() + 1);
   }

   return occurrences;
}

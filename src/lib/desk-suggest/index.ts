import { db } from "@/db/client";
import { bookings, desks, users } from "@/db/schema";
import { and, eq, count, desc, sql } from "drizzle-orm";

export async function suggestDesk(userId: string, date: Date, floorId: string): Promise<string | null> {
   const user = await db.select().from(users).where(eq(users.userId, userId)).limit(1);
   if (!user[0]) {
      return null;
   }

   const accountId = user[0].accountId;
   const teamId = user[0].teamId;

   const bookedDeskIds = await db
      .select({ deskId: bookings.deskId })
      .from(bookings)
      .where(eq(bookings.date, date));

   const bookedIds = bookedDeskIds.map((b) => b.deskId);

   const availableDesks = await db
      .select()
      .from(desks)
      .where(
         and(
            eq(desks.floorId, floorId),
            eq(desks.status, "available"),
            bookedIds.length > 0 ? sql`${desks.deskId} NOT IN ${bookedIds}` : undefined,
         ),
      );

   if (availableDesks.length === 0) {
      return null;
   }

   const pastBookings = await db
      .select({ deskId: bookings.deskId, count: count() })
      .from(bookings)
      .where(and(eq(bookings.userId, userId), sql`${bookings.date} < ${date}`))
      .groupBy(bookings.deskId)
      .orderBy(desc(count()));

   for (const past of pastBookings) {
      const available = availableDesks.find((d) => d.deskId === past.deskId);
      if (available) {
         return available.deskId;
      }
   }

   if (teamId) {
      const teammates = await db.select().from(users).where(eq(users.teamId, teamId));
      const teammateIds = teammates.map((t) => t.userId).filter((id) => id !== userId);

      if (teammateIds.length > 0) {
         const teammateBookings = await db
            .select({ deskId: bookings.deskId })
            .from(bookings)
            .where(and(eq(bookings.date, date), sql`${bookings.userId} IN ${teammateIds}`));

         const teammateDeskIds = teammateBookings.map((b) => b.deskId);
         const teammateDesksWithZones = await db
            .select()
            .from(desks)
            .where(sql`${desks.deskId} IN ${teammateDeskIds}`);

         const teammateZones = [...new Set(teammateDesksWithZones.map((d) => d.zoneId).filter(Boolean))];

         if (teammateZones.length > 0) {
            for (const zone of teammateZones) {
               const available = availableDesks.find((d) => d.zoneId === zone);
               if (available) {
                  return available.deskId;
               }
            }
         }
      }
   }

   return availableDesks[0].deskId;
}

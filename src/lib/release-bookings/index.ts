import { and, eq, isNull, lt } from "drizzle-orm";
import { db } from "@/db/client";
import { bookings, desks, floors, offices } from "@/db/schema";
import { track } from "@/lib/analytics";
import { writeAuditLog } from "@/lib/audit-log";

export async function releaseUncheckedBookings(): Promise<number> {
   const today = new Date();
   today.setHours(0, 0, 0, 0);

   const uncheckedBookings = await db
      .select({
         bookingId: bookings.bookingId,
         deskId: bookings.deskId,
         userId: bookings.userId,
         accountId: offices.accountId,
         timezone: offices.timezone,
      })
      .from(bookings)
      .innerJoin(desks, eq(bookings.deskId, desks.deskId))
      .innerJoin(floors, eq(desks.floorId, floors.floorId))
      .innerJoin(offices, eq(floors.officeId, offices.officeId))
      .where(and(eq(bookings.date, today), eq(bookings.status, "active"), isNull(bookings.checkedInAt)));

   const now = new Date();
   let releasedCount = 0;

   for (const booking of uncheckedBookings) {
      const officeTime = new Date(
         now.toLocaleString("en-US", { timeZone: booking.timezone })
      );
      const hour = officeTime.getHours();
      const minutes = officeTime.getMinutes();
      const currentMinutes = hour * 60 + minutes;

      if (currentMinutes >= 10 * 60) {
         await db
            .update(bookings)
            .set({ status: "released" })
            .where(eq(bookings.bookingId, booking.bookingId));

         await track("no_show", {
            accountId: booking.accountId,
            userId: booking.userId,
            platform: "web",
            properties: {
               bookingId: booking.bookingId,
               deskId: booking.deskId,
               reason: "auto_release",
            },
         });

         await writeAuditLog({
            accountId: booking.accountId,
            actorUserId: booking.userId,
            action: "booking_released",
            targetType: "booking",
            targetId: booking.bookingId,
            metadata: { deskId: booking.deskId, reason: "auto_release" },
         });

         releasedCount++;
      }
   }

   return releasedCount;
}

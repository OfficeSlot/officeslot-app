import { and, eq, gte } from "drizzle-orm";
import { db } from "../client";
import { bookings } from "../schema";
import { track } from "@/lib/analytics";
import { writeAuditLog } from "@/lib/audit-log";

export async function getBooking(bookingId: string) {
   const result = await db.select().from(bookings).where(eq(bookings.bookingId, bookingId)).limit(1);
   return result[0];
}

export async function createBooking(data: {
   deskId: string;
   userId: string;
   date: Date;
   accountId: string;
   platform: "web" | "mobile_web";
}) {
   try {
      const result = await db
         .insert(bookings)
         .values({
            deskId: data.deskId,
            userId: data.userId,
            date: data.date,
         })
         .returning();
      const booking = result[0];

      await track("booking_created", {
         accountId: data.accountId,
         userId: data.userId,
         platform: data.platform,
         properties: { deskId: data.deskId, date: data.date.toISOString(), resource: "desk" },
      });

      await writeAuditLog({
         accountId: data.accountId,
         actorUserId: data.userId,
         action: "booking_created",
         targetType: "booking",
         targetId: booking.bookingId,
         metadata: { deskId: data.deskId, date: data.date.toISOString() },
      });

      return booking;
   } catch (error) {
      const code = error && typeof error === "object" && "code" in error ? String(error.code) : "";
      const message = error instanceof Error ? error.message : "";
      if (code === "23505" || message.includes("UNIQUE") || message.includes("duplicate key")) {
         throw new Error("This desk is already booked for the selected date");
      }
      throw error;
   }
}

export async function deleteBooking(
   bookingId: string,
   accountId: string,
   userId: string,
   platform: "web" | "mobile_web",
) {
   await db.delete(bookings).where(eq(bookings.bookingId, bookingId));

   await track("booking_cancelled", {
      accountId,
      userId,
      platform,
      properties: { bookingId, resource: "desk" },
   });

   await writeAuditLog({
      accountId,
      actorUserId: userId,
      action: "booking_cancelled",
      targetType: "booking",
      targetId: bookingId,
   });
}

export async function getUpcomingBookings(userId: string) {
   const now = new Date();
   return db
      .select()
      .from(bookings)
      .where(and(eq(bookings.userId, userId), gte(bookings.date, now)))
      .orderBy(bookings.date);
}

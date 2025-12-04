import { and, eq, gte } from "drizzle-orm";
import { db } from "../client";
import { bookings } from "../schema";

export async function getBooking(bookingId: string) {
   const result = await db
      .select()
      .from(bookings)
      .where(eq(bookings.bookingId, bookingId))
      .limit(1);
   return result[0];
}

export async function createBooking(data: {
   deskId: string;
   userId: string;
   date: Date;
}) {
   try {
      const result = await db.insert(bookings).values(data).returning();
      return result[0];
   } catch (error) {
      if (error instanceof Error && error.message.includes("UNIQUE")) {
         throw new Error("This desk is already booked for the selected date");
      }
      throw error;
   }
}

export async function deleteBooking(bookingId: string) {
   await db.delete(bookings).where(eq(bookings.bookingId, bookingId));
}

export async function getUpcomingBookings(userId: string) {
   const now = new Date();
   return db
      .select()
      .from(bookings)
      .where(and(eq(bookings.userId, userId), gte(bookings.date, now)))
      .orderBy(bookings.date);
}

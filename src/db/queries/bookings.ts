import { eq } from "drizzle-orm";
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
   const result = await db.insert(bookings).values(data).returning();
   return result[0];
}

import { eq } from "drizzle-orm";
import { db } from "../client";
import { roomBookings } from "../schema";

export async function createRoomBooking(data: {
   roomId: string;
   userId: string;
   startTime: Date;
   endTime: Date;
}) {
   const result = await db.insert(roomBookings).values(data).returning();
   return result[0];
}

export async function getRoomBooking(bookingId: string) {
   const result = await db
      .select()
      .from(roomBookings)
      .where(eq(roomBookings.bookingId, bookingId))
      .limit(1);
   return result[0];
}

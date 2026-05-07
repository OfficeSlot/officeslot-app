import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getUserByEmail } from "@/db/queries/users";
import { deleteParkingBooking } from "@/db/queries/parking";
import { db } from "@/db/client";
import { events, parkingBookings } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
   const session = await auth();
   if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
   }

   const user = await getUserByEmail(session.user.email);
   if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
   }

   const { id } = await params;

   const booking = await db.query.parkingBookings.findFirst({
      where: eq(parkingBookings.parkingBookingId, id),
   });

   if (!booking || booking.userId !== user.userId) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
   }

   try {
      await deleteParkingBooking(id);

      await db.insert(events).values({
         eventName: "booking_cancelled",
         accountId: user.accountId,
         userId: user.userId,
         platform: "web",
         properties: { resource: "parking" },
      });

      return NextResponse.json({ success: true });
   } catch (error) {
      console.error("Failed to delete parking booking:", error);
      return NextResponse.json({ error: "Failed to delete booking" }, { status: 500 });
   }
}

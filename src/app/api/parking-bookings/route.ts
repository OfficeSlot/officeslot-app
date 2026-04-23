import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getUserByEmail } from "@/db/queries/users";
import { getAvailableParkingSpaces, createParkingBooking } from "@/db/queries/parking";
import { db } from "@/db/client";
import { events } from "@/db/schema";

export async function POST(request: Request) {
   const session = await auth();
   if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
   }

   const user = await getUserByEmail(session.user.email);
   if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
   }

   const body = await request.json();
   const { parkingSpaceId, date } = body;

   if (!parkingSpaceId || !date) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
   }

   const bookingDate = new Date(date);
   bookingDate.setHours(0, 0, 0, 0);

   try {
      const booking = await createParkingBooking({
         parkingSpaceId,
         userId: user.userId,
         date: bookingDate,
      });

      await db.insert(events).values({
         eventName: "booking_created",
         accountId: user.accountId,
         userId: user.userId,
         platform: "web",
         properties: { resource: "parking" },
      });

      return NextResponse.json(booking, { status: 201 });
   } catch (error) {
      console.error("Failed to create parking booking:", error);
      return NextResponse.json({ error: "Failed to create booking" }, { status: 500 });
   }
}

export async function GET(request: Request) {
   const session = await auth();
   if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
   }

   const { searchParams } = new URL(request.url);
   const officeId = searchParams.get("officeId");
   const date = searchParams.get("date");

   if (!officeId || !date) {
      return NextResponse.json({ error: "Missing officeId or date" }, { status: 400 });
   }

   const bookingDate = new Date(date);
   bookingDate.setHours(0, 0, 0, 0);

   try {
      const spaces = await getAvailableParkingSpaces(officeId, bookingDate);
      return NextResponse.json(spaces);
   } catch (error) {
      console.error("Failed to fetch parking spaces:", error);
      return NextResponse.json({ error: "Failed to fetch spaces" }, { status: 500 });
   }
}

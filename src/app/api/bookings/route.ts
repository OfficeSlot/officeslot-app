import { NextRequest, NextResponse } from "next/server";
import { createBooking } from "@/db/queries/bookings";
import { getPlatformFromUserAgent } from "@/lib/analytics/user-agent";
import { createParkingBooking, getAvailableParkingSpaces } from "@/db/queries/parking";
import { getDeskForAccount } from "@/db/queries/offices";
import { getCurrentUser } from "@/lib/current-user";
import { hasParkingModule } from "@/lib/account-modules";
import { db } from "@/db/client";
import { events } from "@/db/schema";

export async function POST(request: NextRequest) {
   const user = await getCurrentUser();
   if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
   }

   const body = await request.json();
   const { deskId, date, addParking } = body;
   const { userId, accountId } = user;

   if (typeof deskId !== "string" || typeof date !== "string" || Number.isNaN(new Date(date).getTime())) {
      return NextResponse.json({ error: "Missing desk or date" }, { status: 400 });
   }

   const desk = await getDeskForAccount(deskId, accountId);
   if (!desk) {
      return NextResponse.json({ error: "Desk not found" }, { status: 404 });
   }
   const officeId = desk.officeId;

   const userAgent = request.headers.get("user-agent") || "";
   const platform = getPlatformFromUserAgent(userAgent);

   let booking;
   try {
      booking = await createBooking({
         deskId,
         userId,
         date: new Date(date),
         accountId,
         platform,
      });
   } catch (error) {
      if (error instanceof Error && error.message.includes("already booked")) {
         return NextResponse.json({ error: error.message }, { status: 409 });
      }
      throw error;
   }

   if (addParking && officeId) {
      if (hasParkingModule(user.account.settings)) {
         const bookingDate = new Date(date);
         bookingDate.setHours(0, 0, 0, 0);
         const available = await getAvailableParkingSpaces(officeId, bookingDate);
         if (available.length > 0) {
            try {
               await createParkingBooking({
                  parkingSpaceId: available[0].parkingSpaceId,
                  userId,
                  date: bookingDate,
               });

               await db.insert(events).values({
                  eventName: "booking_created",
                  accountId,
                  userId,
                  platform,
                  properties: { resource: "parking" },
               });
            } catch (error) {
               console.error("Failed to create parking booking:", error);
            }
         }
      }
   }

   return NextResponse.json(booking);
}

import { NextRequest, NextResponse } from "next/server";
import { createBooking } from "@/db/queries/bookings";
import { getPlatformFromUserAgent } from "@/lib/analytics/user-agent";
import { createParkingBooking, getAvailableParkingSpaces } from "@/db/queries/parking";
import { getUserByEmail } from "@/db/queries/users";
import { getAccountById } from "@/db/queries/accounts";
import { db } from "@/db/client";
import { events } from "@/db/schema";

export async function POST(request: NextRequest) {
   const body = await request.json();
   const { deskId, userId, date, accountId, addParking, officeId } = body;

   const userAgent = request.headers.get("user-agent") || "";
   const platform = getPlatformFromUserAgent(userAgent);

   const booking = await createBooking({
      deskId,
      userId,
      date: new Date(date),
      accountId,
      platform,
   });

   if (addParking && officeId) {
      const account = await getAccountById(accountId);
      if (account?.settings?.parking === true) {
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

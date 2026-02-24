import { NextRequest, NextResponse } from "next/server";
import { createBooking } from "@/db/queries/bookings";
import { getPlatformFromUserAgent } from "@/lib/analytics/user-agent";

export async function POST(request: NextRequest) {
   const body = await request.json();
   const { deskId, userId, date, accountId } = body;

   const userAgent = request.headers.get("user-agent") || "";
   const platform = getPlatformFromUserAgent(userAgent);

   const booking = await createBooking({
      deskId,
      userId,
      date: new Date(date),
      accountId,
      platform,
   });

   return NextResponse.json(booking);
}

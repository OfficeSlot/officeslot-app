import { NextRequest, NextResponse } from "next/server";
import { createBooking } from "@/db/queries/bookings";

export async function POST(request: NextRequest) {
   const body = await request.json();
   const { deskId, userId, date, accountId } = body;

   const booking = await createBooking({
      deskId,
      userId,
      date: new Date(date),
      accountId,
   });

   return NextResponse.json(booking);
}

import { NextRequest, NextResponse } from "next/server";
import { getBooking } from "@/db/queries/bookings";

export async function GET(
   request: NextRequest,
   { params }: { params: Promise<{ id: string }> }
) {
   const { id } = await params;
   const booking = await getBooking(id);

   if (!booking) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
   }

   return NextResponse.json(booking);
}

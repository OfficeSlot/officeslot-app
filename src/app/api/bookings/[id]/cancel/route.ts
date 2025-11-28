import { NextRequest, NextResponse } from "next/server";
import { deleteBooking } from "@/db/queries/bookings";

export async function POST(
   request: NextRequest,
   { params }: { params: Promise<{ id: string }> }
) {
   const { id } = await params;
   await deleteBooking(id);
   return NextResponse.json({ success: true });
}

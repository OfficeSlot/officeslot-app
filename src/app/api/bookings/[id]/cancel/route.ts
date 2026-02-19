import { NextRequest, NextResponse } from "next/server";
import { deleteBooking } from "@/db/queries/bookings";

export async function POST(
   request: NextRequest,
   { params }: { params: Promise<{ id: string }> }
) {
   const { id } = await params;
   const body = await request.json();
   const { accountId, userId } = body;
   await deleteBooking(id, accountId, userId);
   return NextResponse.json({ success: true });
}

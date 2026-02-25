import { NextRequest, NextResponse } from "next/server";
import { deleteBooking } from "@/db/queries/bookings";
import { getPlatformFromUserAgent } from "@/lib/analytics/user-agent";

export async function POST(
   request: NextRequest,
   { params }: { params: Promise<{ id: string }> }
) {
   const { id } = await params;
   const body = await request.json();
   const { accountId, userId } = body;

   const userAgent = request.headers.get("user-agent") || "";
   const platform = getPlatformFromUserAgent(userAgent);

   await deleteBooking(id, accountId, userId, platform);
   return NextResponse.json({ success: true });
}

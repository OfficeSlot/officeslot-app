import { NextRequest, NextResponse } from "next/server";
import { deleteBooking, getBooking } from "@/db/queries/bookings";
import { getPlatformFromUserAgent } from "@/lib/analytics/user-agent";
import { getCurrentUser } from "@/lib/current-user";

export async function POST(
   request: NextRequest,
   { params }: { params: Promise<{ id: string }> }
) {
   const { id } = await params;
   const user = await getCurrentUser();
   if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
   }

   const booking = await getBooking(id);
   if (!booking || booking.userId !== user.userId) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
   }

   const userAgent = request.headers.get("user-agent") || "";
   const platform = getPlatformFromUserAgent(userAgent);

   await deleteBooking(id, user.accountId, user.userId, platform);
   return NextResponse.json({ success: true });
}

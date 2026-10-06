import { NextRequest, NextResponse } from "next/server";
import { updateRecurringSeries } from "@/db/queries/recurring-bookings";
import { getPlatformFromUserAgent } from "@/lib/analytics/user-agent";

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
   const { id } = await params;
   const body = await request.json();
   const { weekday, startTime, endTime, accountId, userId } = body;

   const userAgent = request.headers.get("user-agent") || "";
   const platform = getPlatformFromUserAgent(userAgent);

   const series = await updateRecurringSeries(
      id,
      { weekday, startTime, endTime },
      accountId,
      userId,
      platform,
   );

   return NextResponse.json(series);
}

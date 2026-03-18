import { NextRequest, NextResponse } from "next/server";
import { createRecurringSeries, getUserRecurringSeries } from "@/db/queries/recurring-bookings";
import { getPlatformFromUserAgent } from "@/lib/analytics/user-agent";

export async function POST(request: NextRequest) {
   const body = await request.json();
   const { deskId, userId, weekday, startTime, endTime, startDate, endDate, accountId } = body;

   const userAgent = request.headers.get("user-agent") || "";
   const platform = getPlatformFromUserAgent(userAgent);

   const series = await createRecurringSeries({
      deskId,
      userId,
      weekday,
      startTime,
      endTime,
      startDate: new Date(startDate),
      endDate: endDate ? new Date(endDate) : undefined,
      accountId,
      platform,
   });

   return NextResponse.json(series);
}

export async function GET(request: NextRequest) {
   const { searchParams } = new URL(request.url);
   const userId = searchParams.get("userId");

   if (!userId) {
      return NextResponse.json({ error: "userId is required" }, { status: 400 });
   }

   const series = await getUserRecurringSeries(userId);
   return NextResponse.json(series);
}

import { NextRequest, NextResponse } from "next/server";
import { cancelOccurrence } from "@/db/queries/recurring-bookings";
import { getPlatformFromUserAgent } from "@/lib/analytics/user-agent";

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
   const { id } = await params;
   const body = await request.json();
   const { date, accountId, userId } = body;

   const userAgent = request.headers.get("user-agent") || "";
   const platform = getPlatformFromUserAgent(userAgent);

   const cancellation = await cancelOccurrence(id, new Date(date), accountId, userId, platform);

   return NextResponse.json(cancellation);
}

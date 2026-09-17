import { NextRequest, NextResponse } from "next/server";
import { releaseUncheckedBookings } from "@/lib/release-bookings";

export async function GET(request: NextRequest) {
   const authHeader = request.headers.get("authorization");
   const cronSecret = process.env.CRON_SECRET;

   if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
   }

   try {
      const releasedCount = await releaseUncheckedBookings();
      return NextResponse.json({ success: true, releasedCount });
   } catch (error) {
      console.error("Failed to release bookings:", error);
      return NextResponse.json(
         { error: "Failed to release bookings" },
         { status: 500 }
      );
   }
}

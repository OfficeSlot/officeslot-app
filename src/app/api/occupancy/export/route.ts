import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getOccupancyData } from "@/app/(app)/admin/occupancy/actions";

export async function GET(request: NextRequest) {
   const session = await auth();
   if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
   }

   const searchParams = request.nextUrl.searchParams;
   const officeId = searchParams.get("officeId");
   const startDate = searchParams.get("startDate");
   const endDate = searchParams.get("endDate");

   if (!officeId || !startDate || !endDate) {
      return NextResponse.json({ error: "Missing required parameters" }, { status: 400 });
   }

   const data = await getOccupancyData(officeId, startDate, endDate);

   const csvLines = ["Type,Name,Booked Desks,Total Desks,Occupancy Rate"];

   for (const row of data.byFloor) {
      csvLines.push(`Floor,${row.floor},${row.bookedDesks},${row.totalDesks},${row.occupancyRate}%`);
   }

   for (const row of data.byWeekday) {
      csvLines.push(
         `Weekday,${row.weekday},${row.bookedDesks},${row.totalDesks},${row.occupancyRate}%`,
      );
   }

   const csv = csvLines.join("\n");

   return new NextResponse(csv, {
      headers: {
         "Content-Type": "text/csv",
         "Content-Disposition": `attachment; filename="occupancy-${startDate}-${endDate}.csv"`,
      },
   });
}

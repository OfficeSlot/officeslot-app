import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
   return NextResponse.json({
      rooms: [],
      message: "Room availability coming soon",
   });
}

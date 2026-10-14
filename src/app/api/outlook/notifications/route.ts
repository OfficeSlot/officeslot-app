import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
   const validationToken = request.nextUrl.searchParams.get("validationToken");

   if (validationToken) {
      return new NextResponse(validationToken, {
         status: 200,
         headers: { "Content-Type": "text/plain" },
      });
   }

   try {
      const body = await request.json();
      console.log("Outlook notification received:", body);
      return NextResponse.json({ success: true });
   } catch (error) {
      console.error("Failed to process Outlook notification:", error);
      return NextResponse.json(
         { error: "Failed to process notification" },
         { status: 500 }
      );
   }
}

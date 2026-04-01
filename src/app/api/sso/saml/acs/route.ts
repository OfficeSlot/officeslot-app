import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
   const body = await request.text();

   return NextResponse.json(
      { error: "SAML assertion consumer service not yet implemented" },
      { status: 501 },
   );
}

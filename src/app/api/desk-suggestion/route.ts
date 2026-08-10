import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { suggestDesk } from "@/lib/desk-suggest";
import { isFeatureEnabled } from "@/lib/feature-flags";
import { db } from "@/db/client";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function GET(request: NextRequest) {
   const session = await auth();
   if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
   }

   const user = await db.select().from(users).where(eq(users.email, session.user.email)).limit(1);
   if (!user[0]) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
   }

   const accountId = user[0].accountId;
   const userId = user[0].userId;

   const enabled = await isFeatureEnabled(accountId, "ai_desk_suggest");
   if (!enabled) {
      return NextResponse.json({ suggestion: null });
   }

   const searchParams = request.nextUrl.searchParams;
   const date = searchParams.get("date");
   const floorId = searchParams.get("floorId");

   if (!date || !floorId) {
      return NextResponse.json({ error: "Missing date or floorId" }, { status: 400 });
   }

   const dateObj = new Date(date);
   const deskId = await suggestDesk(userId, dateObj, floorId);

   return NextResponse.json({ suggestion: deskId });
}

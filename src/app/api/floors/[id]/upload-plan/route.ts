import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db/client";
import { floors } from "@/db/schema";
import { eq } from "drizzle-orm";
import { saveFloorPlan } from "@/lib/floorplans";

const MAX_FILE_SIZE = 10 * 1024 * 1024;

export async function POST(
   request: NextRequest,
   { params }: { params: Promise<{ id: string }> }
) {
   const { id } = await params;
   const formData = await request.formData();
   const file = formData.get("file") as File;

   if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
   }

   if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
         { error: "File too large. Maximum size is 10MB" },
         { status: 413 }
      );
   }

   const filepath = await saveFloorPlan(id, file);

   await db
      .update(floors)
      .set({
         mapUrl: filepath,
         uploadedAt: new Date(),
         uploadedBy: "admin",
      })
      .where(eq(floors.floorId, id));

   return NextResponse.json({ success: true, path: filepath });
}

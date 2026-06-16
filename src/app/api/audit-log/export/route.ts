import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/db/client";
import { auditLog, users } from "@/db/schema";
import { eq, desc } from "drizzle-orm";

export async function GET() {
   const session = await auth();
   if (!session?.user?.email) {
      return new NextResponse("Unauthorized", { status: 401 });
   }

   const result = await db.select().from(users).where(eq(users.email, session.user.email)).limit(1);
   const user = result[0];

   if (!user) {
      return new NextResponse("Unauthorized", { status: 401 });
   }

   const logs = await db
      .select({
         id: auditLog.id,
         action: auditLog.action,
         actorUserId: auditLog.actorUserId,
         actorEmail: users.email,
         actorName: users.fullName,
         targetType: auditLog.targetType,
         targetId: auditLog.targetId,
         metadata: auditLog.metadata,
         createdAt: auditLog.createdAt,
      })
      .from(auditLog)
      .leftJoin(users, eq(auditLog.actorUserId, users.userId))
      .where(eq(auditLog.accountId, user.accountId))
      .orderBy(desc(auditLog.createdAt));

   const csvHeader = "Timestamp,Actor,Action,Target Type,Target ID,Metadata\n";
   const csvRows = logs
      .map((log) => {
         const timestamp = log.createdAt.toISOString();
         const actor = log.actorName || log.actorEmail || "System";
         const action = log.action.replace(/_/g, " ");
         const targetType = log.targetType || "";
         const targetId = log.targetId || "";
         const metadata = JSON.stringify(log.metadata || {});

         return `"${timestamp}","${actor}","${action}","${targetType}","${targetId}","${metadata.replace(/"/g, '""')}"`;
      })
      .join("\n");

   const csv = csvHeader + csvRows;

   return new NextResponse(csv, {
      status: 200,
      headers: {
         "Content-Type": "text/csv",
         "Content-Disposition": `attachment; filename="audit-log-${new Date().toISOString().split("T")[0]}.csv"`,
      },
   });
}

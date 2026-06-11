import { db } from "@/db/client";
import { auditLog, type AuditAction } from "@/db/schema";

export async function writeAuditLog(params: {
   accountId: string;
   actorUserId?: string;
   action: AuditAction;
   targetType?: string;
   targetId?: string;
   metadata?: Record<string, unknown>;
}): Promise<void> {
   await db.insert(auditLog).values({
      accountId: params.accountId,
      actorUserId: params.actorUserId,
      action: params.action,
      targetType: params.targetType,
      targetId: params.targetId,
      metadata: params.metadata || {},
   });
}

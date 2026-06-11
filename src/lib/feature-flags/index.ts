import { db } from "@/db/client";
import { featureFlags } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { track } from "@/lib/analytics";
import { writeAuditLog } from "@/lib/audit-log";

export async function isFeatureEnabled(accountId: string, flagName: string): Promise<boolean> {
   const result = await db
      .select()
      .from(featureFlags)
      .where(and(eq(featureFlags.accountId, accountId), eq(featureFlags.flagName, flagName)))
      .limit(1);

   return result.length > 0;
}

export async function enableFeature(
   accountId: string,
   flagName: string,
   userId: string,
   platform: "web" | "mobile_web"
): Promise<void> {
   const existing = await isFeatureEnabled(accountId, flagName);
   if (!existing) {
      await db.insert(featureFlags).values({
         accountId,
         flagName,
      });
      await track("feature_enabled", {
         accountId,
         userId,
         platform,
         properties: { flag: flagName },
      });

      await writeAuditLog({
         accountId,
         actorUserId: userId,
         action: "feature_flag_enabled",
         targetType: "feature_flag",
         targetId: flagName,
         metadata: { flagName },
      });
   }
}

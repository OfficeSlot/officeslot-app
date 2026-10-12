"use server";

import { auth } from "@/lib/auth";
import { db } from "@/db/client";
import { accounts, users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { writeAuditLog } from "@/lib/audit-log";
import { demoAccountId } from "@/lib/current-user";

export async function updateAccountSettings(
   accountId: string,
   settings: Record<string, unknown>
) {
   const session = await auth();
   if (!session?.user?.email) {
      throw new Error("Unauthorized");
   }

   const result = await db.select().from(users).where(eq(users.email, session.user.email)).limit(1);
   const currentUser = result[0];

   if (!currentUser || currentUser.role !== "admin") {
      throw new Error("Unauthorized");
   }

   await db.update(accounts).set({ settings }).where(eq(accounts.accountId, accountId));

   await writeAuditLog({
      accountId,
      actorUserId: currentUser.userId,
      action: "account_settings_changed",
      targetType: "account",
      targetId: accountId,
      metadata: { settings },
   });
}

export async function updateSsoSettings(
   accountId: string,
   ssoConfig: {
      ssoIdpEntityId?: string;
      ssoUrl?: string;
      ssoCertificate?: string;
      ssoEnforced?: boolean;
   }
) {
   const session = await auth();
   if (!session?.user?.email) {
      throw new Error("Unauthorized");
   }

   const result = await db.select().from(users).where(eq(users.email, session.user.email)).limit(1);
   const currentUser = result[0];

   if (!currentUser || currentUser.role !== "admin") {
      throw new Error("Unauthorized");
   }

   if (accountId === demoAccountId) {
      throw new Error("SSO settings are locked in the demo workspace.");
   }

   await db
      .update(accounts)
      .set({
         ssoIdpEntityId: ssoConfig.ssoIdpEntityId,
         ssoUrl: ssoConfig.ssoUrl,
         ssoCertificate: ssoConfig.ssoCertificate,
         ssoEnforced: ssoConfig.ssoEnforced ? 1 : 0,
      })
      .where(eq(accounts.accountId, accountId));

   await writeAuditLog({
      accountId,
      actorUserId: currentUser.userId,
      action: "sso_settings_changed",
      targetType: "account",
      targetId: accountId,
      metadata: { ssoEnforced: ssoConfig.ssoEnforced },
   });
}

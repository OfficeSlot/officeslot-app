"use server";

import { auth } from "@/lib/auth";
import { db } from "@/db/client";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { writeAuditLog } from "@/lib/audit-log";

export async function updateUserRole(userId: string, newRole: "admin" | "member") {
   const session = await auth();
   if (!session?.user?.email) {
      throw new Error("Unauthorized");
   }

   const result = await db.select().from(users).where(eq(users.email, session.user.email)).limit(1);
   const currentUser = result[0];

   if (!currentUser || currentUser.role !== "admin") {
      throw new Error("Unauthorized");
   }

   await db.update(users).set({ role: newRole }).where(eq(users.userId, userId));

   await writeAuditLog({
      accountId: currentUser.accountId,
      actorUserId: currentUser.userId,
      action: "user_role_changed",
      targetType: "user",
      targetId: userId,
      metadata: { newRole },
   });
}

export async function deactivateUser(userId: string) {
   const session = await auth();
   if (!session?.user?.email) {
      throw new Error("Unauthorized");
   }

   const userResult = await db.select().from(users).where(eq(users.email, session.user.email)).limit(1);
   const currentUser = userResult[0];

   if (!currentUser || currentUser.role !== "admin") {
      throw new Error("Unauthorized");
   }

   await db.update(users).set({ status: "inactive" }).where(eq(users.userId, userId));

   await writeAuditLog({
      accountId: currentUser.accountId,
      actorUserId: currentUser.userId,
      action: "user_deactivated",
      targetType: "user",
      targetId: userId,
   });
}

export async function inviteUser(email: string, fullName: string, accountId: string) {
   const session = await auth();
   if (!session?.user?.email) {
      throw new Error("Unauthorized");
   }

   const userResult = await db.select().from(users).where(eq(users.email, session.user.email)).limit(1);
   const currentUser = userResult[0];

   if (!currentUser || currentUser.role !== "admin") {
      throw new Error("Unauthorized");
   }

   const result = await db
      .insert(users)
      .values({
         email,
         fullName,
         accountId,
         role: "member",
         status: "invited",
      })
      .returning();

   const newUser = result[0];

   await writeAuditLog({
      accountId,
      actorUserId: currentUser.userId,
      action: "user_invited",
      targetType: "user",
      targetId: newUser.userId,
      metadata: { email, fullName },
   });

   return newUser;
}

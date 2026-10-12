import { cache } from "react";
import { redirect } from "next/navigation";
import type { Session } from "next-auth";
import { auth } from "@/lib/auth";
import { db } from "@/db/client";
import { getAccountById } from "@/db/queries/accounts";
import { getUserByEmail, getUserById } from "@/db/queries/users";
import { and, eq } from "drizzle-orm";
import { teams, users, type accounts } from "@/db/schema";

export const demoAccountId = "acc_demo";
const demoTeamId = "tem_demo_product";

export type CurrentUser = typeof users.$inferSelect & {
   account: typeof accounts.$inferSelect;
};

/** "anna.berg@x.com" -> "Anna Berg". Falls back to the local part when it has no letters. */
function fullNameFromEmail(email: string): string {
   const localPart = email.split("@")[0];
   const name = localPart
      .split(/[^\p{L}]+/u)
      .filter(Boolean)
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(" ");
   return name || localPart;
}

/** Every signed-in person without a OfficeSlot user joins the demo workspace as an admin, in its Product team when it exists. */
async function joinDemoAccount(userId: string, email: string) {
   const demoAccount = await getAccountById(demoAccountId);
   if (!demoAccount) {
      return undefined;
   }

   const demoTeam = await db.query.teams.findFirst({
      where: and(eq(teams.teamId, demoTeamId), eq(teams.accountId, demoAccount.accountId)),
   });

   await db
      .insert(users)
      .values({
         userId,
         accountId: demoAccount.accountId,
         email,
         fullName: fullNameFromEmail(email),
         role: "admin",
         status: "active",
         teamId: demoTeam?.teamId,
      })
      .onConflictDoNothing();

   return (await getUserById(userId)) ?? (await getUserByEmail(email));
}

/**
 * Resolves the OfficeSlot user for a session: by `session.user.id` first, then by email.
 * Without a user row, the person joins the demo account when it exists.
 * Reads the session itself when none is passed. Returns null when no user row or account exists.
 */
export const getCurrentUser = cache(async (session?: Session | null): Promise<CurrentUser | null> => {
   const activeSession = session === undefined ? await auth() : session;
   const sessionUser = activeSession?.user;
   if (!sessionUser) {
      return null;
   }

   let user = sessionUser.id ? await getUserById(sessionUser.id) : undefined;
   if (!user && sessionUser.email) {
      user = await getUserByEmail(sessionUser.email);
   }
   if (!user && sessionUser.id && sessionUser.email) {
      user = await joinDemoAccount(sessionUser.id, sessionUser.email);
   }
   if (!user) {
      return null;
   }

   const account = await getAccountById(user.accountId);
   if (!account) {
      return null;
   }

   return { ...user, account };
});

/** Redirects to /login without a session and to /dashboard when the OfficeSlot user is not set up. */
export async function requireCurrentUser(): Promise<CurrentUser> {
   const session = await auth();
   if (!session?.user) {
      redirect("/login");
   }
   const user = await getCurrentUser();
   if (!user) {
      redirect("/dashboard");
   }
   return user;
}

/** Like `requireCurrentUser`, but also redirects non-admins to /dashboard. */
export async function requireAdmin(): Promise<CurrentUser> {
   const user = await requireCurrentUser();
   if (user.role !== "admin") {
      redirect("/dashboard");
   }
   return user;
}

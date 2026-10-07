import { cache } from "react";
import { redirect } from "next/navigation";
import type { Session } from "next-auth";
import { auth } from "@/lib/auth";
import { getAccountById } from "@/db/queries/accounts";
import { getUserByEmail, getUserById } from "@/db/queries/users";
import type { accounts, users } from "@/db/schema";

export type CurrentUser = typeof users.$inferSelect & {
   account: typeof accounts.$inferSelect;
};

/**
 * Resolves the OfficeSlot user for a session: by `session.user.id` first, then by email.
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

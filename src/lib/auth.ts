import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { eq } from "drizzle-orm";
import { db } from "@/db/client";
import { authUsers, users } from "@/db/schema";
import { writeAuditLog } from "@/lib/audit-log";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function normalizeEmail(value: unknown): string | null {
   if (typeof value !== "string") {
      return null;
   }
   const email = value.trim().toLowerCase();
   return emailPattern.test(email) ? email : null;
}

/** Returns the auth user for the email, creating it on first sign-in so the id stays stable per email. */
async function findOrCreateAuthUser(email: string) {
   const [created] = await db
      .insert(authUsers)
      .values({ email })
      .onConflictDoNothing({ target: authUsers.email })
      .returning();
   if (created) {
      return created;
   }
   const [existing] = await db.select().from(authUsers).where(eq(authUsers.email, email)).limit(1);
   return existing;
}

export const { handlers, signIn, signOut, auth } = NextAuth({
   trustHost: true,
   secret: process.env["AUTH_SECRET"],
   logger: {
      error(error) {
         const authError = error instanceof Error ? error : new Error(String(error));
         console.error("auth", authError.name, authError.message);
      },
   },
   session: { strategy: "jwt" },
   providers: [
      Credentials({
         credentials: {
            email: { label: "Email address", type: "email" },
         },
         async authorize(credentials) {
            const email = normalizeEmail(credentials?.email);
            if (!email) {
               return null;
            }
            const authUser = await findOrCreateAuthUser(email);
            if (!authUser?.email) {
               return null;
            }
            return { id: authUser.id, email: authUser.email, name: authUser.name };
         },
      }),
   ],
   pages: {
      signIn: "/login",
   },
   callbacks: {
      async signIn({ user }) {
         if (user.email) {
            const result = await db.select().from(users).where(eq(users.email, user.email)).limit(1);
            const dbUser = result[0];
            if (dbUser) {
               await writeAuditLog({
                  accountId: dbUser.accountId,
                  actorUserId: dbUser.userId,
                  action: "user_signed_in",
                  targetType: "user",
                  targetId: dbUser.userId,
               });
            }
         }
         return true;
      },
      jwt({ token, user }) {
         if (user) {
            token.sub = user.id;
            token.email = user.email;
         }
         return token;
      },
      session({ session, token }) {
         if (token.sub) {
            session.user.id = token.sub;
         }
         if (token.email) {
            session.user.email = token.email;
         }
         return session;
      },
   },
});

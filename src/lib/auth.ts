import { DrizzleAdapter } from "@auth/drizzle-adapter";
import NextAuth from "next-auth";
import Nodemailer from "next-auth/providers/nodemailer";
import { db } from "@/db/client";
import { authAccounts, authSessions, authUsers, authVerificationTokens } from "@/db/schema";

const emailFrom = process.env.EMAIL_FROM;
const mailgunDomain = process.env.MAILGUN_DOMAIN;
const mailgunApiKey = process.env.MAILGUN_API_KEY;

async function sendMagicLink(identifier: string, url: string) {
   if (!mailgunApiKey || !mailgunDomain || !emailFrom) {
      console.log(`Magic link for ${identifier}: ${url}`);
      return;
   }

   const host = process.env.MAILGUN_REGION === "eu" ? "api.eu.mailgun.net" : "api.mailgun.net";
   const href = url.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
   const body = new URLSearchParams({
      from: emailFrom,
      to: identifier,
      subject: "Sign in to OfficeSlot",
      text: `Sign in to OfficeSlot:\n\n${url}\n`,
      html: `<p><a href="${href}">Sign in to OfficeSlot</a></p><p>${href}</p>`,
   });
   const response = await fetch(`https://${host}/v3/${mailgunDomain}/messages`, {
      method: "POST",
      headers: {
         Authorization: `Basic ${Buffer.from(`api:${mailgunApiKey}`).toString("base64")}`,
      },
      body,
   });

   if (!response.ok) {
      throw new Error(`Mailgun rejected the sign-in email (${response.status})`);
   }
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
   adapter: DrizzleAdapter(db, {
      usersTable: authUsers,
      accountsTable: authAccounts,
      sessionsTable: authSessions,
      verificationTokensTable: authVerificationTokens,
   }),
   providers: [
      Nodemailer({
         server: "smtp://127.0.0.1:25",
         from: emailFrom || "OfficeSlot <noreply@officeslot.example>",
         async sendVerificationRequest({ identifier, url }) {
            await sendMagicLink(identifier, url);
         },
      }),
   ],
   pages: {
      signIn: "/login",
      verifyRequest: "/login/verify",
   },
   callbacks: {
      async signIn({ user }) {
         if (user.email) {
            const { writeAuditLog } = await import("@/lib/audit-log");
            const { users } = await import("@/db/schema");
            const { eq } = await import("drizzle-orm");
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
   },
});

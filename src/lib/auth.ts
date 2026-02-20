import { DrizzleAdapter } from "@auth/drizzle-adapter";
import NextAuth from "next-auth";
import Nodemailer from "next-auth/providers/nodemailer";
import { db } from "@/db/client";

const emailFrom = process.env.EMAIL_FROM || "noreply@officeslot.example";
const emailServer = process.env.EMAIL_SERVER;

export const { handlers, signIn, signOut, auth } = NextAuth({
   adapter: DrizzleAdapter(db),
   providers: [
      Nodemailer({
         server: emailServer || "smtp://127.0.0.1:25",
         from: emailFrom,
         // Auth.js rejects a missing server. Without EMAIL_SERVER, log the link.
         ...(emailServer
            ? {}
            : {
                 async sendVerificationRequest({ identifier, url }) {
                    console.log(`Magic link for ${identifier}: ${url}`);
                 },
              }),
      }),
   ],
   pages: {
      signIn: "/login",
      verifyRequest: "/login/verify",
   },
});

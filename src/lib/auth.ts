import { DrizzleAdapter } from "@auth/drizzle-adapter";
import NextAuth from "next-auth";
import Nodemailer from "next-auth/providers/nodemailer";
import { db } from "@/db/client";

export const { handlers, signIn, signOut, auth } = NextAuth({
   adapter: DrizzleAdapter(db),
   providers: [
      Nodemailer({
         server: process.env.EMAIL_SERVER || "",
         from: process.env.EMAIL_FROM || "noreply@officeslot.example",
      }),
   ],
   pages: {
      signIn: "/login",
      verifyRequest: "/login/verify",
   },
});

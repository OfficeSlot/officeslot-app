"use server";

import { AuthError } from "next-auth";
import { redirect } from "next/navigation";
import { signIn } from "@/lib/auth";

export async function signInWithEmail(formData: FormData) {
   try {
      await signIn("credentials", { email: formData.get("email"), redirectTo: "/dashboard" });
   } catch (error) {
      if (error instanceof AuthError) {
         redirect("/login?error=invalid-email");
      }
      throw error;
   }
}

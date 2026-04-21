"use server";

import { signIn } from "@/lib/auth";
import { getAccountByDomain } from "@/db/queries/accounts";

export async function requestMagicLink(formData: FormData) {
   await signIn("nodemailer", formData);
}

export async function checkSsoRequired(email: string): Promise<boolean> {
   const domain = email.split("@")[1];
   if (!domain) {
      return false;
   }

   const account = await getAccountByDomain(domain);
   return account !== undefined && account.ssoEnforced !== 0;
}

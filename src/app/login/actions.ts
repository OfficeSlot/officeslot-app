"use server";

import { signIn } from "@/lib/auth";

export async function requestMagicLink(formData: FormData) {
   await signIn("nodemailer", formData);
}

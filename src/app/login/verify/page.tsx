import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

export const instant = false;

export default async function VerifyRequestPage() {
   const session = await auth();
   if (session?.user) redirect("/dashboard");

   return (
      <main className="flex min-h-screen items-center justify-center p-4">
         <div className="w-full max-w-md space-y-8 text-center">
            <div>
               <h1 className="text-4xl font-semibold tracking-tight">Check your email</h1>
               <p className="mt-4 text-neutral-600 dark:text-neutral-400">
                  A sign in link has been sent to your email address.
               </p>
            </div>
         </div>
      </main>
   );
}

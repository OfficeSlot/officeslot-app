import { auth } from "@/lib/auth";

export default async function DashboardPage() {
   const session = await auth();

   return (
      <div className="space-y-8">
         <div>
            <h2 className="text-3xl font-semibold tracking-tight">
               Welcome back
            </h2>
            <p className="mt-2 text-neutral-600 dark:text-neutral-400">
               Signed in as {session?.user?.email}
            </p>
         </div>

         <div className="rounded-lg border border-neutral-200 bg-white p-6 dark:border-neutral-800 dark:bg-neutral-950">
            <h3 className="text-lg font-medium">Your Account</h3>
            <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">
               Dashboard features coming soon.
            </p>
         </div>
      </div>
   );
}

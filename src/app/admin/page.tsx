import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

export const instant = false;

export default async function AdminPage() {
   const session = await auth();
   if (!session?.user) {
      redirect("/login");
   }

   return (
      <div className="p-8">
         <h1 className="text-3xl font-bold mb-6 text-gray-900 dark:text-white">
            Admin
         </h1>
         <div className="space-y-6">
            <div className="rounded-lg border border-neutral-200 bg-white p-6 dark:border-neutral-800 dark:bg-neutral-950">
               <h2 className="text-xl font-semibold mb-4">Manage Users</h2>
               <p className="text-neutral-600 dark:text-neutral-400">
                  User management interface
               </p>
            </div>
            <div className="rounded-lg border border-neutral-200 bg-white p-6 dark:border-neutral-800 dark:bg-neutral-950">
               <h2 className="text-xl font-semibold mb-4">Manage Offices</h2>
               <p className="text-neutral-600 dark:text-neutral-400">
                  Office management interface
               </p>
            </div>
         </div>
      </div>
   );
}

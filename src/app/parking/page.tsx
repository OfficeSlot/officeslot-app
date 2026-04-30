import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getUserByEmail } from "@/db/queries/users";
import { getAccountById } from "@/db/queries/accounts";

export const instant = false;

export default async function BookParkingPage() {
   const session = await auth();
   if (!session?.user?.email) {
      redirect("/login");
   }

   const user = await getUserByEmail(session.user.email);
   if (!user) {
      redirect("/login");
   }

   const account = await getAccountById(user.accountId);
   const parkingEnabled = account?.settings?.parking === true;

   if (!parkingEnabled) {
      redirect("/dashboard");
   }

   return (
      <div className="min-h-screen bg-white p-4 dark:bg-neutral-950 sm:p-8">
         <div className="mx-auto max-w-2xl">
            <h1 className="mb-4 text-2xl font-bold text-neutral-900 dark:text-neutral-100 sm:mb-6 sm:text-3xl">
               Book Parking
            </h1>
            <form className="space-y-4">
               <div>
                  <label
                     htmlFor="office"
                     className="mb-1 block text-sm font-medium text-neutral-700 dark:text-neutral-300"
                  >
                     Office
                  </label>
                  <select
                     id="office"
                     name="office"
                     className="w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100"
                  >
                     <option value="">Select office</option>
                  </select>
               </div>
               <div>
                  <label
                     htmlFor="date"
                     className="mb-1 block text-sm font-medium text-neutral-700 dark:text-neutral-300"
                  >
                     Date
                  </label>
                  <input
                     type="date"
                     id="date"
                     name="date"
                     min={new Date().toISOString().split("T")[0]}
                     className="w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100"
                  />
               </div>
               <div>
                  <label
                     htmlFor="parking"
                     className="mb-1 block text-sm font-medium text-neutral-700 dark:text-neutral-300"
                  >
                     Parking Space
                  </label>
                  <select
                     id="parking"
                     name="parking"
                     className="w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100"
                  >
                     <option value="">Select parking space</option>
                  </select>
               </div>
               <button
                  type="submit"
                  className="w-full rounded-md bg-neutral-900 px-4 py-2 font-medium text-white hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-neutral-200"
               >
                  Book Parking
               </button>
            </form>
         </div>
      </div>
   );
}

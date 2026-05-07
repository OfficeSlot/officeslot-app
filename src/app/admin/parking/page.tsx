import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getUserByEmail } from "@/db/queries/users";
import { getAccountById } from "@/db/queries/accounts";

export const instant = false;

export default async function AdminParkingPage() {
   const session = await auth();
   if (!session?.user?.email) {
      redirect("/login");
   }

   const user = await getUserByEmail(session.user.email);
   if (!user || user.role !== "admin") {
      redirect("/dashboard");
   }

   const account = await getAccountById(user.accountId);
   if (!account) {
      redirect("/dashboard");
   }

   return (
      <div className="p-8">
         <h1 className="mb-6 text-3xl font-bold text-neutral-900 dark:text-neutral-100">
            Parking Spaces
         </h1>
         <div className="space-y-6">
            <div className="rounded-lg border border-neutral-200 bg-white p-6 dark:border-neutral-800 dark:bg-neutral-950">
               <h2 className="mb-4 text-xl font-semibold">Add Parking Space</h2>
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
                        required
                        className="w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100"
                     >
                        <option value="">Select office</option>
                     </select>
                  </div>
                  <div>
                     <label
                        htmlFor="label"
                        className="mb-1 block text-sm font-medium text-neutral-700 dark:text-neutral-300"
                     >
                        Label
                     </label>
                     <input
                        type="text"
                        id="label"
                        name="label"
                        required
                        placeholder="e.g. P1, A-12"
                        className="w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100"
                     />
                  </div>
                  <div>
                     <label
                        htmlFor="type"
                        className="mb-1 block text-sm font-medium text-neutral-700 dark:text-neutral-300"
                     >
                        Type
                     </label>
                     <select
                        id="type"
                        name="type"
                        className="w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100"
                     >
                        <option value="standard">Standard</option>
                        <option value="accessible">Accessible</option>
                     </select>
                  </div>
                  <button
                     type="submit"
                     className="rounded-md bg-neutral-900 px-4 py-2 font-medium text-white hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-neutral-200"
                  >
                     Add Space
                  </button>
               </form>
            </div>

            <div className="rounded-lg border border-neutral-200 bg-white p-6 dark:border-neutral-800 dark:bg-neutral-950">
               <h2 className="mb-4 text-xl font-semibold">Parking Spaces</h2>
               <p className="text-sm text-neutral-600 dark:text-neutral-400">
                  No parking spaces configured yet
               </p>
            </div>
         </div>
      </div>
   );
}

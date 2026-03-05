import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

export const instant = false;

export default async function BookPage() {
   const session = await auth();
   if (!session?.user) {
      redirect("/login");
   }

   return (
      <div className="min-h-screen bg-white dark:bg-gray-900 p-4 sm:p-8">
         <div className="max-w-2xl mx-auto">
            <h1 className="text-2xl sm:text-3xl font-bold mb-4 sm:mb-6 text-gray-900 dark:text-white">
               Book a Desk
            </h1>
            <form className="space-y-4">
               <div>
                  <label
                     htmlFor="office"
                     className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                  >
                     Office
                  </label>
                  <select
                     id="office"
                     name="office"
                     className="w-full border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                  >
                     <option value="">Select office</option>
                  </select>
               </div>
               <div>
                  <label
                     htmlFor="floor"
                     className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                  >
                     Floor
                  </label>
                  <select
                     id="floor"
                     name="floor"
                     className="w-full border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                  >
                     <option value="">Select floor</option>
                  </select>
               </div>
               <div>
                  <label
                     htmlFor="date"
                     className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                  >
                     Date
                  </label>
                  <input
                     type="date"
                     id="date"
                     name="date"
                     min={new Date().toISOString().split("T")[0]}
                     className="w-full border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                  />
               </div>
               <div>
                  <label
                     htmlFor="desk"
                     className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                  >
                     Desk
                  </label>
                  <select
                     id="desk"
                     name="desk"
                     className="w-full border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                  >
                     <option value="">Select desk</option>
                  </select>
               </div>
               <button
                  type="submit"
                  className="w-full bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 text-white font-medium py-2 px-4 rounded-md"
               >
                  Book Desk
               </button>
            </form>
         </div>
      </div>
   );
}

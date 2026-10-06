import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

export const instant = false;

export default async function OccurrencesPage({ params }: { params: Promise<{ id: string }> }) {
   const session = await auth();
   if (!session?.user) {
      redirect("/login");
   }

   return (
      <div className="min-h-screen bg-white dark:bg-gray-900 p-4 sm:p-8">
         <div className="max-w-4xl mx-auto">
            <h1 className="text-2xl sm:text-3xl font-bold mb-6 text-gray-900 dark:text-white">
               Recurring Booking Occurrences
            </h1>

            <div className="space-y-4">
               <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg flex justify-between items-center">
                  <div>
                     <p className="font-medium text-gray-900 dark:text-white">Monday, Jan 20, 2025</p>
                     <p className="text-sm text-gray-600 dark:text-gray-400">09:00 - 17:00</p>
                  </div>
                  <button className="px-4 py-2 bg-red-600 hover:bg-red-700 dark:bg-red-500 dark:hover:bg-red-600 text-white rounded-md text-sm">
                     Cancel
                  </button>
               </div>
            </div>
         </div>
      </div>
   );
}

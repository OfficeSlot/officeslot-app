import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

export const instant = false;

export default async function EditSeriesPage({ params }: { params: Promise<{ id: string }> }) {
   const session = await auth();
   if (!session?.user) {
      redirect("/login");
   }

   return (
      <div className="min-h-screen bg-white dark:bg-gray-900 p-4 sm:p-8">
         <div className="max-w-2xl mx-auto">
            <h1 className="text-2xl sm:text-3xl font-bold mb-6 text-gray-900 dark:text-white">
               Edit Recurring Booking
            </h1>

            <form className="space-y-4 p-4 sm:p-6 bg-gray-50 dark:bg-gray-800 rounded-lg">
               <div>
                  <label
                     htmlFor="weekday"
                     className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                  >
                     Weekday
                  </label>
                  <select
                     id="weekday"
                     name="weekday"
                     className="w-full border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                  >
                     <option value="1">Monday</option>
                     <option value="2">Tuesday</option>
                     <option value="3">Wednesday</option>
                     <option value="4">Thursday</option>
                     <option value="5">Friday</option>
                  </select>
               </div>
               <div className="grid grid-cols-2 gap-4">
                  <div>
                     <label
                        htmlFor="startTime"
                        className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                     >
                        Start Time
                     </label>
                     <input
                        type="time"
                        id="startTime"
                        name="startTime"
                        className="w-full border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                     />
                  </div>
                  <div>
                     <label
                        htmlFor="endTime"
                        className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                     >
                        End Time
                     </label>
                     <input
                        type="time"
                        id="endTime"
                        name="endTime"
                        className="w-full border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                     />
                  </div>
               </div>
               <button
                  type="submit"
                  className="w-full bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 text-white font-medium py-2 px-4 rounded-md"
               >
                  Save Changes
               </button>
            </form>
         </div>
      </div>
   );
}

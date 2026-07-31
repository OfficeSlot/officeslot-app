import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getOfficesByAccount } from "@/db/queries/offices";
import { getOccupancyData } from "./actions";
import { db } from "@/db/client";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";

export const instant = false;

export default async function OccupancyPage({
   searchParams,
}: {
   searchParams: Promise<{ officeId?: string; startDate?: string; endDate?: string }>;
}) {
   const session = await auth();
   if (!session?.user?.email) {
      redirect("/login");
   }

   const result = await db.select().from(users).where(eq(users.email, session.user.email)).limit(1);
   const user = result[0];

   if (!user) {
      redirect("/login");
   }

   const params = await searchParams;
   const offices = await getOfficesByAccount(user.accountId);

   const selectedOfficeId = params.officeId || offices[0]?.officeId;
   const today = new Date().toISOString().split("T")[0];
   const startDate = params.startDate || today;
   const endDate = params.endDate || today;

   const occupancyData = selectedOfficeId
      ? await getOccupancyData(selectedOfficeId, startDate, endDate)
      : null;

   return (
      <div className="p-8">
         <h1 className="text-3xl font-bold mb-6 text-gray-900 dark:text-white">Occupancy Dashboard</h1>

         <div className="rounded-lg border border-neutral-200 bg-white p-6 dark:border-neutral-800 dark:bg-neutral-950 mb-6">
            <form method="GET" className="space-y-4">
               <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                     <label htmlFor="officeId" className="block text-sm font-medium mb-2">
                        Office
                     </label>
                     <select
                        id="officeId"
                        name="officeId"
                        defaultValue={selectedOfficeId}
                        className="w-full rounded-md border border-neutral-300 bg-white px-3 py-2 dark:border-neutral-700 dark:bg-neutral-900"
                     >
                        {offices.map((office) => (
                           <option key={office.officeId} value={office.officeId}>
                              {office.name}
                           </option>
                        ))}
                     </select>
                  </div>
                  <div>
                     <label htmlFor="startDate" className="block text-sm font-medium mb-2">
                        Start Date
                     </label>
                     <input
                        type="date"
                        id="startDate"
                        name="startDate"
                        defaultValue={startDate}
                        className="w-full rounded-md border border-neutral-300 bg-white px-3 py-2 dark:border-neutral-700 dark:bg-neutral-900"
                     />
                  </div>
                  <div>
                     <label htmlFor="endDate" className="block text-sm font-medium mb-2">
                        End Date
                     </label>
                     <input
                        type="date"
                        id="endDate"
                        name="endDate"
                        defaultValue={endDate}
                        className="w-full rounded-md border border-neutral-300 bg-white px-3 py-2 dark:border-neutral-700 dark:bg-neutral-900"
                     />
                  </div>
               </div>
               <div className="flex gap-4">
                  <button
                     type="submit"
                     className="rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
                  >
                     Update
                  </button>
                  {selectedOfficeId && (
                     <a
                        href={`/api/occupancy/export?officeId=${selectedOfficeId}&startDate=${startDate}&endDate=${endDate}`}
                        className="rounded-md bg-green-600 px-4 py-2 text-white hover:bg-green-700"
                     >
                        Download CSV
                     </a>
                  )}
               </div>
            </form>
         </div>

         {occupancyData && (
            <>
               <div className="rounded-lg border border-neutral-200 bg-white p-6 dark:border-neutral-800 dark:bg-neutral-950 mb-6">
                  <h2 className="text-xl font-semibold mb-4">Occupancy by Floor</h2>
                  <div className="overflow-x-auto">
                     <table className="w-full">
                        <thead>
                           <tr className="border-b border-neutral-200 dark:border-neutral-800">
                              <th className="text-left py-2 px-4">Floor</th>
                              <th className="text-right py-2 px-4">Booked Desks</th>
                              <th className="text-right py-2 px-4">Total Desks</th>
                              <th className="text-right py-2 px-4">Occupancy Rate</th>
                           </tr>
                        </thead>
                        <tbody>
                           {occupancyData.byFloor.map((row) => {
                              const bgColor =
                                 row.occupancyRate >= 80
                                    ? "bg-red-100 dark:bg-red-900"
                                    : row.occupancyRate >= 60
                                      ? "bg-yellow-100 dark:bg-yellow-900"
                                      : "bg-green-100 dark:bg-green-900";
                              return (
                                 <tr key={row.floor} className="border-b border-neutral-200 dark:border-neutral-800">
                                    <td className="py-2 px-4">{row.floor}</td>
                                    <td className="text-right py-2 px-4">{row.bookedDesks}</td>
                                    <td className="text-right py-2 px-4">{row.totalDesks}</td>
                                    <td className={`text-right py-2 px-4 ${bgColor}`}>{row.occupancyRate}%</td>
                                 </tr>
                              );
                           })}
                        </tbody>
                     </table>
                  </div>
               </div>

               <div className="rounded-lg border border-neutral-200 bg-white p-6 dark:border-neutral-800 dark:bg-neutral-950">
                  <h2 className="text-xl font-semibold mb-4">Occupancy by Weekday</h2>
                  <div className="overflow-x-auto">
                     <table className="w-full">
                        <thead>
                           <tr className="border-b border-neutral-200 dark:border-neutral-800">
                              <th className="text-left py-2 px-4">Weekday</th>
                              <th className="text-right py-2 px-4">Booked Desks</th>
                              <th className="text-right py-2 px-4">Total Desks</th>
                              <th className="text-right py-2 px-4">Occupancy Rate</th>
                           </tr>
                        </thead>
                        <tbody>
                           {occupancyData.byWeekday.map((row) => {
                              const bgColor =
                                 row.occupancyRate >= 80
                                    ? "bg-red-100 dark:bg-red-900"
                                    : row.occupancyRate >= 60
                                      ? "bg-yellow-100 dark:bg-yellow-900"
                                      : "bg-green-100 dark:bg-green-900";
                              return (
                                 <tr key={row.weekday} className="border-b border-neutral-200 dark:border-neutral-800">
                                    <td className="py-2 px-4">{row.weekday}</td>
                                    <td className="text-right py-2 px-4">{row.bookedDesks}</td>
                                    <td className="text-right py-2 px-4">{row.totalDesks}</td>
                                    <td className={`text-right py-2 px-4 ${bgColor}`}>{row.occupancyRate}%</td>
                                 </tr>
                              );
                           })}
                        </tbody>
                     </table>
                  </div>
               </div>
            </>
         )}
      </div>
   );
}

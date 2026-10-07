import { requireAdmin } from "@/lib/current-user";
import { getOfficesByAccount } from "@/db/queries/offices";
import { getParkingSpacesByOffice } from "@/db/queries/parking";

export const instant = false;

export default async function AdminParkingPage() {
   const user = await requireAdmin();
   const offices = await getOfficesByAccount(user.accountId);
   const officesWithSpaces = await Promise.all(
      offices.map(async (office) => ({
         ...office,
         spaces: await getParkingSpacesByOffice(office.officeId),
      })),
   );
   const spaceCount = officesWithSpaces.reduce((sum, office) => sum + office.spaces.length, 0);

   return (
      <div>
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
                        {offices.map((office) => (
                           <option key={office.officeId} value={office.officeId}>
                              {office.name}
                           </option>
                        ))}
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
               {spaceCount === 0 ? (
                  <p className="text-sm text-neutral-600 dark:text-neutral-400">
                     No parking spaces configured yet
                  </p>
               ) : (
                  <div className="space-y-4">
                     {officesWithSpaces
                        .filter((office) => office.spaces.length > 0)
                        .map((office) => (
                           <div key={office.officeId}>
                              <h3 className="mb-2 text-sm font-medium">{office.name}</h3>
                              <ul className="space-y-1 text-sm text-neutral-700 dark:text-neutral-300">
                                 {office.spaces.map((space) => (
                                    <li key={space.parkingSpaceId}>
                                       {space.label}
                                       {space.type === "accessible" ? " (accessible)" : ""}
                                    </li>
                                 ))}
                              </ul>
                           </div>
                        ))}
                  </div>
               )}
            </div>
         </div>
      </div>
   );
}

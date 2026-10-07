"use client";

// Form for creating a weekly recurring desk booking.

import { useActionState } from "react";
import { createSeries, type CreateSeriesState } from "./actions";

export type CreateSeriesFormProps = {
   desks: { deskId: string; name: string; floorName: string; officeName: string }[];
   today: string;
};

const fieldClass =
   "w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100";
const labelClass = "mb-1 block text-sm font-medium text-neutral-700 dark:text-neutral-300";

export default function CreateSeriesForm({ desks, today }: CreateSeriesFormProps) {
   const [state, formAction, pending] = useActionState<CreateSeriesState, FormData>(createSeries, {});

   return (
      <form action={formAction} className="space-y-4">
         <div>
            <label htmlFor="desk" className={labelClass}>
               Desk
            </label>
            <select id="desk" name="desk" required defaultValue="" className={fieldClass}>
               <option value="">Select desk</option>
               {desks.map((desk) => (
                  <option key={desk.deskId} value={desk.deskId}>
                     {desk.name} ({desk.floorName}, {desk.officeName})
                  </option>
               ))}
            </select>
         </div>
         <div>
            <label htmlFor="weekday" className={labelClass}>
               Weekday
            </label>
            <select id="weekday" name="weekday" required defaultValue="" className={fieldClass}>
               <option value="">Select weekday</option>
               <option value="1">Monday</option>
               <option value="2">Tuesday</option>
               <option value="3">Wednesday</option>
               <option value="4">Thursday</option>
               <option value="5">Friday</option>
            </select>
         </div>
         <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
               <label htmlFor="startTime" className={labelClass}>
                  Start time
               </label>
               <input type="time" id="startTime" name="startTime" required defaultValue="09:00" className={fieldClass} />
            </div>
            <div>
               <label htmlFor="endTime" className={labelClass}>
                  End time
               </label>
               <input type="time" id="endTime" name="endTime" required defaultValue="17:00" className={fieldClass} />
            </div>
         </div>
         <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
               <label htmlFor="startDate" className={labelClass}>
                  Start date
               </label>
               <input
                  type="date"
                  id="startDate"
                  name="startDate"
                  required
                  min={today}
                  defaultValue={today}
                  className={fieldClass}
               />
            </div>
            <div>
               <label htmlFor="endDate" className={labelClass}>
                  End date (optional)
               </label>
               <input type="date" id="endDate" name="endDate" min={today} className={fieldClass} />
            </div>
         </div>
         {state.error && <p className="text-sm text-red-600 dark:text-red-400">{state.error}</p>}
         {state.created && !pending && (
            <p className="text-sm text-green-700 dark:text-green-400">Recurring booking created.</p>
         )}
         <button
            type="submit"
            disabled={pending}
            className="w-full rounded-md bg-neutral-900 px-4 py-2 font-medium text-white hover:bg-neutral-800 disabled:opacity-50 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-neutral-200"
         >
            {pending ? "Creating..." : "Create recurring booking"}
         </button>
      </form>
   );
}

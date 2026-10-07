"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { loadAvailableDesks, type AvailableDesk } from "./actions";

export type BookingOffice = {
   officeId: string;
   name: string;
   floors: { floorId: string; name: string }[];
};

export interface BookPageClientProps {
   suggestEnabled: boolean;
   parkingEnabled: boolean;
   offices: BookingOffice[];
   today: string;
}

const fieldClass =
   "w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100";
const labelClass = "mb-1 block text-sm font-medium text-neutral-700 dark:text-neutral-300";

export default function BookPageClient({ suggestEnabled, parkingEnabled, offices, today }: BookPageClientProps) {
   const router = useRouter();
   const [selectedOffice, setSelectedOffice] = useState(offices[0]?.officeId ?? "");
   const [selectedFloor, setSelectedFloor] = useState(offices[0]?.floors[0]?.floorId ?? "");
   const [selectedDate, setSelectedDate] = useState(today);
   const [desks, setDesks] = useState<AvailableDesk[]>([]);
   const [loadingDesks, setLoadingDesks] = useState(false);
   const [selectedDesk, setSelectedDesk] = useState("");
   const [addParking, setAddParking] = useState(false);
   const [suggestion, setSuggestion] = useState<string | null>(null);
   const [loadingSuggestion, setLoadingSuggestion] = useState(false);
   const [submitting, setSubmitting] = useState(false);
   const [error, setError] = useState<string | null>(null);

   const floors = offices.find((office) => office.officeId === selectedOffice)?.floors ?? [];

   useEffect(() => {
      if (!selectedFloor || !selectedDate) {
         return;
      }

      let cancelled = false;

      const fetchDesks = async () => {
         setLoadingDesks(true);
         try {
            const available = await loadAvailableDesks(selectedFloor, selectedDate);
            if (!cancelled) {
               setDesks(available);
               setSelectedDesk((current) =>
                  available.some((desk) => desk.deskId === current) ? current : "",
               );
            }
         } catch {
            if (!cancelled) {
               setDesks([]);
               setError("Could not load desks. Please try again.");
            }
         } finally {
            if (!cancelled) {
               setLoadingDesks(false);
            }
         }
      };

      fetchDesks();

      return () => {
         cancelled = true;
      };
   }, [selectedFloor, selectedDate]);

   useEffect(() => {
      if (!suggestEnabled || !selectedDate || !selectedFloor) {
         return;
      }

      let cancelled = false;

      const fetchSuggestion = async () => {
         setLoadingSuggestion(true);
         try {
            const response = await fetch(
               `/api/desk-suggestion?date=${selectedDate}&floorId=${selectedFloor}`,
            );
            const data = await response.json();
            if (!cancelled) {
               setSuggestion(data.suggestion ?? null);
            }
         } catch {
            if (!cancelled) {
               setSuggestion(null);
            }
         } finally {
            if (!cancelled) {
               setLoadingSuggestion(false);
            }
         }
      };

      fetchSuggestion();

      return () => {
         cancelled = true;
      };
   }, [suggestEnabled, selectedDate, selectedFloor]);

   const suggestedDesk = desks.find((desk) => desk.deskId === suggestion);

   async function book(deskId: string) {
      if (!deskId || !selectedDate) {
         setError("Choose a date and a desk.");
         return;
      }

      setSubmitting(true);
      setError(null);
      try {
         const response = await fetch("/api/bookings", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
               deskId,
               date: selectedDate,
               addParking: parkingEnabled && addParking,
               officeId: selectedOffice,
            }),
         });
         if (!response.ok) {
            const data = await response.json().catch(() => null);
            setError(data?.error ?? "Could not create the booking.");
            setSubmitting(false);
            return;
         }
         router.push("/dashboard");
      } catch {
         setError("Could not create the booking.");
         setSubmitting(false);
      }
   }

   if (offices.length === 0) {
      return (
         <div className="mx-auto max-w-2xl">
            <h1 className="mb-6 text-2xl font-semibold tracking-tight sm:text-3xl">Book a desk</h1>
            <p className="text-neutral-600 dark:text-neutral-400">
               Your account has no offices yet. Ask your admin to add one.
            </p>
         </div>
      );
   }

   return (
      <div className="mx-auto max-w-2xl">
         <h1 className="mb-6 text-2xl font-semibold tracking-tight sm:text-3xl">Book a desk</h1>
         <form
            className="space-y-4"
            onSubmit={(event) => {
               event.preventDefault();
               book(selectedDesk);
            }}
         >
            <div>
               <label htmlFor="office" className={labelClass}>
                  Office
               </label>
               <select
                  id="office"
                  name="office"
                  value={selectedOffice}
                  onChange={(event) => {
                     const officeId = event.target.value;
                     setSelectedOffice(officeId);
                     setSelectedFloor(
                        offices.find((office) => office.officeId === officeId)?.floors[0]?.floorId ?? "",
                     );
                     setDesks([]);
                     setSuggestion(null);
                  }}
                  className={fieldClass}
               >
                  {offices.map((office) => (
                     <option key={office.officeId} value={office.officeId}>
                        {office.name}
                     </option>
                  ))}
               </select>
            </div>
            <div>
               <label htmlFor="floor" className={labelClass}>
                  Floor
               </label>
               <select
                  id="floor"
                  name="floor"
                  value={selectedFloor}
                  onChange={(event) => {
                     setSelectedFloor(event.target.value);
                     setSuggestion(null);
                  }}
                  className={fieldClass}
               >
                  {floors.length === 0 && <option value="">No floors</option>}
                  {floors.map((floor) => (
                     <option key={floor.floorId} value={floor.floorId}>
                        {floor.name}
                     </option>
                  ))}
               </select>
            </div>
            <div>
               <label htmlFor="date" className={labelClass}>
                  Date
               </label>
               <input
                  type="date"
                  id="date"
                  name="date"
                  required
                  value={selectedDate}
                  onChange={(event) => {
                     setSelectedDate(event.target.value);
                     setSuggestion(null);
                  }}
                  min={today}
                  className={fieldClass}
               />
            </div>
            {suggestEnabled && loadingSuggestion && (
               <div className="rounded-md border border-neutral-200 bg-neutral-50 p-4 dark:border-neutral-800 dark:bg-neutral-900">
                  <p className="text-sm text-neutral-600 dark:text-neutral-400">Loading suggestion...</p>
               </div>
            )}
            {suggestEnabled && suggestedDesk && !loadingSuggestion && (
               <div className="rounded-md border border-blue-200 bg-blue-50 p-4 dark:border-blue-800 dark:bg-blue-900/20">
                  <h3 className="mb-2 text-sm font-medium text-blue-900 dark:text-blue-100">Suggested desk</h3>
                  <p className="mb-3 text-sm text-blue-700 dark:text-blue-300">Based on your booking history</p>
                  <button
                     type="button"
                     disabled={submitting}
                     onClick={() => book(suggestedDesk.deskId)}
                     className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50 dark:bg-blue-500 dark:hover:bg-blue-600"
                  >
                     Book {suggestedDesk.name}
                  </button>
               </div>
            )}
            <div>
               <label htmlFor="desk" className={labelClass}>
                  Desk
               </label>
               <select
                  id="desk"
                  name="desk"
                  required
                  value={selectedDesk}
                  onChange={(event) => setSelectedDesk(event.target.value)}
                  className={fieldClass}
               >
                  <option value="">
                     {loadingDesks
                        ? "Loading desks..."
                        : desks.length === 0
                          ? "No desks available"
                          : "Select desk"}
                  </option>
                  {desks.map((desk) => (
                     <option key={desk.deskId} value={desk.deskId}>
                        {desk.name}
                     </option>
                  ))}
               </select>
            </div>
            {parkingEnabled && (
               <label className="flex items-center gap-2 text-sm text-neutral-700 dark:text-neutral-300">
                  <input
                     type="checkbox"
                     checked={addParking}
                     onChange={(event) => setAddParking(event.target.checked)}
                     className="h-4 w-4 rounded border-neutral-300 dark:border-neutral-700"
                  />
                  Add a parking space for this day
               </label>
            )}
            {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
            <button
               type="submit"
               disabled={submitting || loadingDesks}
               className="w-full rounded-md bg-neutral-900 px-4 py-2 font-medium text-white hover:bg-neutral-800 disabled:opacity-50 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-neutral-200"
            >
               {submitting ? "Booking..." : "Book desk"}
            </button>
         </form>
      </div>
   );
}

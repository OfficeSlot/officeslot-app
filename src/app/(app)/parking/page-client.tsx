"use client";

// Parking booking form backed by the parking-bookings API.

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export type ParkingPageClientProps = {
   offices: { officeId: string; name: string }[];
   today: string;
};

type ParkingSpace = {
   parkingSpaceId: string;
   label: string;
   type: "standard" | "accessible";
};

const fieldClass =
   "w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100";
const labelClass = "mb-1 block text-sm font-medium text-neutral-700 dark:text-neutral-300";

export default function ParkingPageClient({ offices, today }: ParkingPageClientProps) {
   const router = useRouter();
   const [officeId, setOfficeId] = useState(offices[0]?.officeId ?? "");
   const [date, setDate] = useState(today);
   const [spaces, setSpaces] = useState<ParkingSpace[]>([]);
   const [loading, setLoading] = useState(false);
   const [spaceId, setSpaceId] = useState("");
   const [submitting, setSubmitting] = useState(false);
   const [error, setError] = useState<string | null>(null);

   useEffect(() => {
      if (!officeId || !date) {
         return;
      }

      let cancelled = false;

      const fetchSpaces = async () => {
         setLoading(true);
         try {
            const response = await fetch(`/api/parking-bookings?officeId=${officeId}&date=${date}`);
            const data = response.ok ? ((await response.json()) as ParkingSpace[]) : [];
            if (!cancelled) {
               setSpaces(data);
               setSpaceId((current) => (data.some((space) => space.parkingSpaceId === current) ? current : ""));
            }
         } catch {
            if (!cancelled) {
               setSpaces([]);
            }
         } finally {
            if (!cancelled) {
               setLoading(false);
            }
         }
      };

      fetchSpaces();

      return () => {
         cancelled = true;
      };
   }, [officeId, date]);

   async function submit(event: React.FormEvent<HTMLFormElement>) {
      event.preventDefault();
      if (!spaceId || !date) {
         setError("Choose a date and a parking space.");
         return;
      }

      setSubmitting(true);
      setError(null);
      const response = await fetch("/api/parking-bookings", {
         method: "POST",
         headers: { "Content-Type": "application/json" },
         body: JSON.stringify({ parkingSpaceId: spaceId, date }),
      }).catch(() => null);

      if (!response?.ok) {
         setError("Could not book the parking space. It may already be taken.");
         setSubmitting(false);
         return;
      }
      router.push("/dashboard");
   }

   return (
      <div className="mx-auto max-w-2xl">
         <h1 className="mb-6 text-2xl font-semibold tracking-tight sm:text-3xl">Book parking</h1>
         <form className="space-y-4" onSubmit={submit}>
            <div>
               <label htmlFor="office" className={labelClass}>
                  Office
               </label>
               <select
                  id="office"
                  name="office"
                  value={officeId}
                  onChange={(event) => setOfficeId(event.target.value)}
                  className={fieldClass}
               >
                  {offices.length === 0 && <option value="">No offices</option>}
                  {offices.map((office) => (
                     <option key={office.officeId} value={office.officeId}>
                        {office.name}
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
                  value={date}
                  min={today}
                  onChange={(event) => setDate(event.target.value)}
                  className={fieldClass}
               />
            </div>
            <div>
               <label htmlFor="parking" className={labelClass}>
                  Parking space
               </label>
               <select
                  id="parking"
                  name="parking"
                  required
                  value={spaceId}
                  onChange={(event) => setSpaceId(event.target.value)}
                  className={fieldClass}
               >
                  <option value="">
                     {loading ? "Loading spaces..." : spaces.length === 0 ? "No spaces available" : "Select parking space"}
                  </option>
                  {spaces.map((space) => (
                     <option key={space.parkingSpaceId} value={space.parkingSpaceId}>
                        {space.label}
                        {space.type === "accessible" ? " (accessible)" : ""}
                     </option>
                  ))}
               </select>
            </div>
            {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
            <button
               type="submit"
               disabled={submitting || loading}
               className="w-full rounded-md bg-neutral-900 px-4 py-2 font-medium text-white hover:bg-neutral-800 disabled:opacity-50 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-neutral-200"
            >
               {submitting ? "Booking..." : "Book parking"}
            </button>
         </form>
      </div>
   );
}

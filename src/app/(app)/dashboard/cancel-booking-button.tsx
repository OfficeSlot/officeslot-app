"use client";

// Cancels one desk booking from the dashboard list.

import { useState, useTransition } from "react";
import { cancelBooking } from "./actions";

export type CancelBookingButtonProps = {
   bookingId: string;
};

export default function CancelBookingButton({ bookingId }: CancelBookingButtonProps) {
   const [pending, startTransition] = useTransition();
   const [error, setError] = useState<string | null>(null);

   return (
      <div className="flex flex-col items-end gap-1">
         <button
            type="button"
            disabled={pending}
            onClick={() => {
               if (!window.confirm("Cancel this booking?")) {
                  return;
               }
               setError(null);
               startTransition(async () => {
                  const result = await cancelBooking(bookingId);
                  if (result.error) {
                     setError(result.error);
                  }
               });
            }}
            className="rounded-md border border-red-300 px-3 py-1 text-sm text-red-700 hover:bg-red-50 disabled:opacity-50 dark:border-red-800 dark:text-red-400 dark:hover:bg-red-950"
         >
            {pending ? "Cancelling..." : "Cancel"}
         </button>
         {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}
      </div>
   );
}

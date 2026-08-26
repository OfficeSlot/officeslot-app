"use client";

import { useState, useEffect } from "react";

export interface BookPageClientProps {
   suggestEnabled: boolean;
}

export default function BookPageClient({ suggestEnabled }: BookPageClientProps) {
   const [selectedDate, setSelectedDate] = useState("");
   const [selectedFloor, setSelectedFloor] = useState("");
   const [suggestion, setSuggestion] = useState<string | null>(null);
   const [loadingSuggestion, setLoadingSuggestion] = useState(false);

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
               setSuggestion(data.suggestion);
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
                     value={selectedFloor}
                     onChange={(e) => setSelectedFloor(e.target.value)}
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
                     value={selectedDate}
                     onChange={(e) => setSelectedDate(e.target.value)}
                     min={new Date().toISOString().split("T")[0]}
                     className="w-full border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                  />
               </div>
               {suggestEnabled && loadingSuggestion && (
                  <div className="bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md p-4">
                     <p className="text-sm text-gray-600 dark:text-gray-400">Loading suggestion...</p>
                  </div>
               )}
               {suggestEnabled && suggestion && !loadingSuggestion && (
                  <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-md p-4">
                     <h3 className="text-sm font-medium text-blue-900 dark:text-blue-100 mb-2">
                        Suggested desk
                     </h3>
                     <p className="text-sm text-blue-700 dark:text-blue-300 mb-3">
                        Based on your booking history
                     </p>
                     <button
                        type="button"
                        className="bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 text-white text-sm font-medium py-2 px-4 rounded-md"
                     >
                        Book {suggestion}
                     </button>
                  </div>
               )}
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

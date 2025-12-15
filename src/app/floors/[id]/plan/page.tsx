"use client";

export default function FloorPlanPage() {
   return (
      <div className="p-8">
         <h1 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white">
            Floor Plan
         </h1>
         <div className="relative border border-gray-300 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 w-full h-[600px] rounded">
            <p className="absolute top-4 left-4 text-gray-600 dark:text-gray-400">
               Floor plan with desk positions
            </p>
         </div>
      </div>
   );
}

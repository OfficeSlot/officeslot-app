// Lists a user's recurring desk booking series.

import { getUserRecurringSeriesWithDesks } from "@/db/queries/recurring-bookings";
import { formatDate, weekdayNames } from "@/lib/dates";
import { EmptyText } from "../section";

export type SeriesListProps = {
   series: Awaited<ReturnType<typeof getUserRecurringSeriesWithDesks>>;
};

export default function SeriesList({ series }: SeriesListProps) {
   if (series.length === 0) {
      return <EmptyText>No recurring bookings yet.</EmptyText>;
   }

   return (
      <ul className="divide-y divide-neutral-200 dark:divide-neutral-800">
         {series.map((item) => (
            <li key={item.seriesId} className="py-3 text-sm">
               <p className="font-medium">
                  Every {weekdayNames[item.weekday] ?? "day"}, {item.startTime} to {item.endTime}
               </p>
               <p className="text-neutral-600 dark:text-neutral-400">
                  {item.deskName} &middot; {item.floorName} &middot; {item.officeName} &middot; from{" "}
                  {formatDate(item.startDate)}
                  {item.endDate ? ` until ${formatDate(item.endDate)}` : ""}
               </p>
            </li>
         ))}
      </ul>
   );
}

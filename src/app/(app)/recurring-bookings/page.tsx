import { requireCurrentUser } from "@/lib/current-user";
import { getDesksByAccount } from "@/db/queries/offices";
import { getUserRecurringSeriesWithDesks } from "@/db/queries/recurring-bookings";
import Section from "../section";
import CreateSeriesForm from "./create-series-form";
import SeriesList from "./series-list";

export const instant = false;

export default async function RecurringBookingsPage() {
   const user = await requireCurrentUser();

   const [desks, series] = await Promise.all([
      getDesksByAccount(user.accountId),
      getUserRecurringSeriesWithDesks(user.userId),
   ]);

   return (
      <div className="mx-auto max-w-4xl space-y-6">
         <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Recurring bookings</h1>
         <Section title="Your recurring bookings">
            <SeriesList series={series} />
         </Section>
         <Section title="Create recurring booking">
            <CreateSeriesForm desks={desks} today={new Date().toISOString().split("T")[0]} />
         </Section>
      </div>
   );
}

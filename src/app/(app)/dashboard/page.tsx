import Link from "next/link";
import { getCurrentUser } from "@/lib/current-user";
import { hasParkingModule } from "@/lib/account-modules";
import { formatDate, startOfToday } from "@/lib/dates";
import { getUpcomingBookingsWithDesks } from "@/db/queries/bookings";
import { getUpcomingParkingBookingsByUser } from "@/db/queries/parking";
import { getUserRecurringSeriesWithDesks } from "@/db/queries/recurring-bookings";
import Section, { EmptyText } from "../section";
import SeriesList from "../recurring-bookings/series-list";
import CancelBookingButton from "./cancel-booking-button";

export const instant = false;

const primaryButton =
   "inline-block rounded-md bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-neutral-200";

export default async function DashboardPage() {
   const user = await getCurrentUser();

   if (!user) {
      return (
         <div className="mx-auto max-w-xl rounded-lg border border-neutral-200 bg-white p-8 text-center dark:border-neutral-800 dark:bg-neutral-950">
            <h1 className="text-2xl font-semibold">Your account is not set up yet</h1>
            <p className="mt-3 text-neutral-600 dark:text-neutral-400">
               You are signed in, but there is no OfficeSlot user for this email address yet. Ask your
               workspace admin to add you, then sign in again.
            </p>
         </div>
      );
   }

   const today = startOfToday();
   const parkingEnabled = hasParkingModule(user.account.settings);
   const [bookings, parkingBookings, series] = await Promise.all([
      getUpcomingBookingsWithDesks(user.userId, today),
      parkingEnabled ? getUpcomingParkingBookingsByUser(user.userId, today) : Promise.resolve([]),
      getUserRecurringSeriesWithDesks(user.userId),
   ]);

   return (
      <div className="space-y-6">
         <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
               <h1 className="text-3xl font-semibold tracking-tight">Welcome back, {user.fullName}</h1>
               <p className="mt-1 text-neutral-600 dark:text-neutral-400">{user.account.name}</p>
            </div>
            <Link href="/book" className={primaryButton}>
               Book a desk
            </Link>
         </div>

         <Section title="Upcoming desk bookings">
            {bookings.length === 0 ? (
               <EmptyText>No upcoming bookings.</EmptyText>
            ) : (
               <ul className="divide-y divide-neutral-200 dark:divide-neutral-800">
                  {bookings.map((booking) => (
                     <li key={booking.bookingId} className="flex items-center justify-between gap-4 py-3">
                        <div className="text-sm">
                           <p className="font-medium">{formatDate(booking.date)}</p>
                           <p className="text-neutral-600 dark:text-neutral-400">
                              {booking.deskName} &middot; {booking.floorName} &middot; {booking.officeName}
                           </p>
                           <p className="text-neutral-600 dark:text-neutral-400">
                              Status: {booking.status === "active" ? "Active" : "Released"} &middot; Checked in:{" "}
                              {booking.checkedInAt ? "Yes" : "No"}
                           </p>
                        </div>
                        <CancelBookingButton bookingId={booking.bookingId} />
                     </li>
                  ))}
               </ul>
            )}
         </Section>

         {parkingEnabled && (
            <Section
               title="Upcoming parking"
               action={
                  <Link href="/parking" className="text-sm font-medium underline underline-offset-4">
                     Book parking
                  </Link>
               }
            >
               {parkingBookings.length === 0 ? (
                  <EmptyText>No upcoming parking bookings.</EmptyText>
               ) : (
                  <ul className="divide-y divide-neutral-200 dark:divide-neutral-800">
                     {parkingBookings.map((parking) => (
                        <li key={parking.parkingBookingId} className="py-3 text-sm">
                           <p className="font-medium">{formatDate(parking.date)}</p>
                           <p className="text-neutral-600 dark:text-neutral-400">
                              Space {parking.parkingSpace.label}
                              {parking.parkingSpace.type === "accessible" ? " (accessible)" : ""} &middot;{" "}
                              {parking.parkingSpace.office.name}
                           </p>
                        </li>
                     ))}
                  </ul>
               )}
            </Section>
         )}

         <Section
            title="Recurring bookings"
            action={
               <Link href="/recurring-bookings" className="text-sm font-medium underline underline-offset-4">
                  Manage
               </Link>
            }
         >
            <SeriesList series={series} />
         </Section>
      </div>
   );
}

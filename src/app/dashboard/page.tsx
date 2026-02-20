import { auth } from "@/lib/auth";
import { getUpcomingBookings } from "@/db/queries/bookings";

export const instant = false;

export default async function DashboardPage() {
   const session = await auth();

   const bookings = session?.user?.id
      ? await getUpcomingBookings(session.user.id)
      : [];

   return (
      <div className="space-y-8">
         <div>
            <h2 className="text-3xl font-semibold tracking-tight">
               Welcome back
            </h2>
            <p className="mt-2 text-neutral-600 dark:text-neutral-400">
               Signed in as {session?.user?.email}
            </p>
         </div>

         <div className="rounded-lg border border-neutral-200 bg-white p-6 dark:border-neutral-800 dark:bg-neutral-950">
            <h3 className="text-lg font-medium">Upcoming Bookings</h3>
            {bookings.length === 0 ? (
               <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">
                  No upcoming bookings
               </p>
            ) : (
               <ul className="mt-4 space-y-2">
                  {bookings.map((booking) => (
                     <li
                        key={booking.bookingId}
                        className="text-sm text-neutral-900 dark:text-neutral-100"
                     >
                        {new Date(booking.date).toLocaleDateString()}
                     </li>
                  ))}
               </ul>
            )}
         </div>
      </div>
   );
}

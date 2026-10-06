import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getUserByEmail } from "@/db/queries/users";
import { isFeatureEnabled } from "@/lib/feature-flags";
import { db } from "@/db/client";
import { users, teams, zones, desks, bookings, floors, offices } from "@/db/schema";
import { eq, and } from "drizzle-orm";

export const instant = false;

export default async function TeamPage() {
   const session = await auth();
   if (!session?.user?.email) {
      redirect("/login");
   }

   const user = await getUserByEmail(session.user.email);
   if (!user) {
      redirect("/login");
   }

   const accountId = user.accountId;
   const userId = user.userId;
   const enabled = await isFeatureEnabled(accountId, "team_zones");

   if (!enabled) {
      return (
         <div className="p-8">
            <h1 className="text-3xl font-bold mb-6 text-gray-900 dark:text-white">My Team</h1>
            <div className="rounded-lg border border-neutral-200 bg-white p-6 dark:border-neutral-800 dark:bg-neutral-950">
               <p className="text-neutral-600 dark:text-neutral-400">Team zones feature is not enabled for your account.</p>
            </div>
         </div>
      );
   }

   const currentUser = await db.select().from(users).where(eq(users.userId, userId)).limit(1);

   if (!currentUser[0]?.teamId) {
      return (
         <div className="p-8">
            <h1 className="text-3xl font-bold mb-6 text-gray-900 dark:text-white">My Team</h1>
            <div className="rounded-lg border border-neutral-200 bg-white p-6 dark:border-neutral-800 dark:bg-neutral-950">
               <p className="text-neutral-600 dark:text-neutral-400">You are not assigned to a team yet.</p>
            </div>
         </div>
      );
   }

   const teamId = currentUser[0].teamId;

   const teamData = await db.select().from(teams).where(eq(teams.teamId, teamId)).limit(1);

   const teamZones = await db
      .select({
         zone: zones,
         floor: floors,
         office: offices,
      })
      .from(zones)
      .innerJoin(floors, eq(zones.floorId, floors.floorId))
      .innerJoin(offices, eq(floors.officeId, offices.officeId))
      .where(eq(zones.teamId, teamId));

   const teammates = await db.select().from(users).where(and(eq(users.teamId, teamId), eq(users.accountId, accountId)));

   const today = new Date();
   today.setHours(0, 0, 0, 0);

   const todayBookings = await db
      .select({
         booking: bookings,
         user: users,
         desk: desks,
      })
      .from(bookings)
      .innerJoin(users, eq(bookings.userId, users.userId))
      .innerJoin(desks, eq(bookings.deskId, desks.deskId))
      .where(and(eq(users.teamId, teamId), eq(bookings.date, today)));

   return (
      <div className="p-8">
         <h1 className="text-3xl font-bold mb-6 text-gray-900 dark:text-white">My Team</h1>

         <div className="space-y-6">
            <div className="rounded-lg border border-neutral-200 bg-white p-6 dark:border-neutral-800 dark:bg-neutral-950">
               <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">{teamData[0]?.name || "Team"}</h2>
               <p className="text-neutral-600 dark:text-neutral-400 mb-4">{teammates.length} team members</p>
            </div>

            <div className="rounded-lg border border-neutral-200 bg-white p-6 dark:border-neutral-800 dark:bg-neutral-950">
               <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Team Zones</h2>
               {teamZones.length === 0 ? (
                  <p className="text-neutral-600 dark:text-neutral-400">No zones assigned to your team yet.</p>
               ) : (
                  <ul className="space-y-2">
                     {teamZones.map((z) => (
                        <li key={z.zone.zoneId} className="text-gray-900 dark:text-white">
                           {z.zone.name} - {z.office.name}, {z.floor.name}
                        </li>
                     ))}
                  </ul>
               )}
            </div>

            <div className="rounded-lg border border-neutral-200 bg-white p-6 dark:border-neutral-800 dark:bg-neutral-950">
               <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Team Bookings Today</h2>
               {todayBookings.length === 0 ? (
                  <p className="text-neutral-600 dark:text-neutral-400">No teammates have booked desks today.</p>
               ) : (
                  <ul className="space-y-2">
                     {todayBookings.map((b) => (
                        <li key={b.booking.bookingId} className="text-gray-900 dark:text-white">
                           {b.user.fullName} - {b.desk.name}
                        </li>
                     ))}
                  </ul>
               )}
            </div>
         </div>
      </div>
   );
}

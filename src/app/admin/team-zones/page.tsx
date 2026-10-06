import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getUserByEmail } from "@/db/queries/users";
import { isFeatureEnabled } from "@/lib/feature-flags";
import { db } from "@/db/client";
import { teams, zones, floors, offices } from "@/db/schema";
import { eq } from "drizzle-orm";

export const instant = false;

export default async function TeamZonesAdminPage() {
   const session = await auth();
   if (!session?.user?.email) {
      redirect("/login");
   }

   const user = await getUserByEmail(session.user.email);
   if (!user) {
      redirect("/login");
   }

   const accountId = user.accountId;
   const enabled = await isFeatureEnabled(accountId, "team_zones");

   if (!enabled) {
      return (
         <div className="p-8">
            <h1 className="text-3xl font-bold mb-6 text-gray-900 dark:text-white">Team Zones</h1>
            <div className="rounded-lg border border-neutral-200 bg-white p-6 dark:border-neutral-800 dark:bg-neutral-950">
               <p className="text-neutral-600 dark:text-neutral-400">Team zones feature is not enabled for your account.</p>
            </div>
         </div>
      );
   }

   const accountTeams = await db.select().from(teams).where(eq(teams.accountId, accountId));

   const accountZones = await db
      .select({
         zone: zones,
         floor: floors,
         office: offices,
         team: teams,
      })
      .from(zones)
      .innerJoin(floors, eq(zones.floorId, floors.floorId))
      .innerJoin(offices, eq(floors.officeId, offices.officeId))
      .leftJoin(teams, eq(zones.teamId, teams.teamId))
      .where(eq(offices.accountId, accountId));

   return (
      <div className="p-8">
         <h1 className="text-3xl font-bold mb-6 text-gray-900 dark:text-white">Team Zones</h1>

         <div className="space-y-6">
            <div className="rounded-lg border border-neutral-200 bg-white p-6 dark:border-neutral-800 dark:bg-neutral-950">
               <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Teams</h2>
               {accountTeams.length === 0 ? (
                  <p className="text-neutral-600 dark:text-neutral-400">No teams created yet.</p>
               ) : (
                  <ul className="space-y-2">
                     {accountTeams.map((team) => (
                        <li key={team.teamId} className="text-gray-900 dark:text-white">
                           {team.name}
                        </li>
                     ))}
                  </ul>
               )}
            </div>

            <div className="rounded-lg border border-neutral-200 bg-white p-6 dark:border-neutral-800 dark:bg-neutral-950">
               <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Zones</h2>
               {accountZones.length === 0 ? (
                  <p className="text-neutral-600 dark:text-neutral-400">No zones created yet.</p>
               ) : (
                  <ul className="space-y-2">
                     {accountZones.map((z) => (
                        <li key={z.zone.zoneId} className="text-gray-900 dark:text-white">
                           {z.zone.name} - {z.office.name}, {z.floor.name}
                           {z.team && <span className="text-neutral-600 dark:text-neutral-400"> (Team: {z.team.name})</span>}
                        </li>
                     ))}
                  </ul>
               )}
            </div>
         </div>
      </div>
   );
}

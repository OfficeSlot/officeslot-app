import Link from "next/link";
import { requireAdmin } from "@/lib/current-user";
import { addDays, formatDate, startOfToday } from "@/lib/dates";
import { getUsersByAccount } from "@/db/queries/users";
import { getFloorsByAccount, getOfficesByAccount } from "@/db/queries/offices";
import { getAccountBookingsInRange } from "@/db/queries/bookings";
import Section, { EmptyText } from "../section";

export const instant = false;

const adminPages = [
   { href: "/admin/parking", title: "Parking", description: "Parking spaces per office" },
   { href: "/admin/team-zones", title: "Team zones", description: "Teams and their zones" },
   { href: "/admin/qr-codes", title: "QR codes", description: "Printable desk check-in codes" },
   { href: "/admin/occupancy", title: "Occupancy", description: "Desk usage by floor and weekday" },
   { href: "/admin/audit-log", title: "Audit log", description: "Recent account activity" },
   { href: "/admin/sso", title: "SSO", description: "SAML single sign-on settings" },
];

const cellClass = "px-3 py-2 text-left";
const headerCellClass = "px-3 py-2 text-left font-medium text-neutral-600 dark:text-neutral-400";

export default async function AdminPage() {
   const user = await requireAdmin();
   const today = startOfToday();

   const [users, offices, floors, todaysBookings] = await Promise.all([
      getUsersByAccount(user.accountId),
      getOfficesByAccount(user.accountId),
      getFloorsByAccount(user.accountId),
      getAccountBookingsInRange(user.accountId, today, addDays(today, 1)),
   ]);

   return (
      <div className="space-y-6">
         <div>
            <h1 className="text-3xl font-semibold tracking-tight">Admin</h1>
            <p className="mt-1 text-neutral-600 dark:text-neutral-400">
               {user.account.name} &middot; <span className="capitalize">{user.account.plan}</span> plan
            </p>
         </div>

         <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {adminPages.map((page) => (
               <Link
                  key={page.href}
                  href={page.href}
                  className="rounded-lg border border-neutral-200 bg-white p-4 hover:border-neutral-400 dark:border-neutral-800 dark:bg-neutral-950 dark:hover:border-neutral-600"
               >
                  <p className="font-medium">{page.title}</p>
                  <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">{page.description}</p>
               </Link>
            ))}
         </div>

         <Section title={`Today's bookings (${formatDate(today)})`}>
            {todaysBookings.length === 0 ? (
               <EmptyText>No desks are booked today.</EmptyText>
            ) : (
               <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                     <thead className="border-b border-neutral-200 dark:border-neutral-800">
                        <tr>
                           <th className={headerCellClass}>Desk</th>
                           <th className={headerCellClass}>User</th>
                           <th className={headerCellClass}>Checked in</th>
                        </tr>
                     </thead>
                     <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
                        {todaysBookings.map((booking) => (
                           <tr key={booking.bookingId}>
                              <td className={cellClass}>
                                 {booking.deskName}
                                 <span className="text-neutral-500 dark:text-neutral-400">
                                    {" "}
                                    &middot; {booking.floorName}, {booking.officeName}
                                 </span>
                              </td>
                              <td className={cellClass}>{booking.userName}</td>
                              <td className={cellClass}>{booking.checkedInAt ? "Yes" : "No"}</td>
                           </tr>
                        ))}
                     </tbody>
                  </table>
               </div>
            )}
         </Section>

         <Section title="Users">
            {users.length === 0 ? (
               <EmptyText>No users yet.</EmptyText>
            ) : (
               <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                     <thead className="border-b border-neutral-200 dark:border-neutral-800">
                        <tr>
                           <th className={headerCellClass}>Name</th>
                           <th className={headerCellClass}>Email</th>
                           <th className={headerCellClass}>Role</th>
                           <th className={headerCellClass}>Status</th>
                        </tr>
                     </thead>
                     <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
                        {users.map((member) => (
                           <tr key={member.userId}>
                              <td className={cellClass}>{member.fullName}</td>
                              <td className={`${cellClass} break-all`}>{member.email}</td>
                              <td className={`${cellClass} capitalize`}>{member.role}</td>
                              <td className={`${cellClass} capitalize`}>{member.status}</td>
                           </tr>
                        ))}
                     </tbody>
                  </table>
               </div>
            )}
         </Section>

         <Section title="Offices">
            {offices.length === 0 ? (
               <EmptyText>No offices yet.</EmptyText>
            ) : (
               <ul className="divide-y divide-neutral-200 dark:divide-neutral-800">
                  {offices.map((office) => {
                     const officeFloors = floors.filter((floor) => floor.officeId === office.officeId);
                     return (
                        <li key={office.officeId} className="py-3 text-sm">
                           <p className="font-medium">{office.name}</p>
                           <p className="text-neutral-600 dark:text-neutral-400">
                              {office.address}, {office.city}
                           </p>
                           {officeFloors.length === 0 ? (
                              <p className="mt-1 text-neutral-600 dark:text-neutral-400">No floors yet.</p>
                           ) : (
                              <ul className="mt-2 space-y-1">
                                 {officeFloors.map((floor) => (
                                    <li key={floor.floorId}>
                                       {floor.name}: {floor.deskCount} {floor.deskCount === 1 ? "desk" : "desks"}
                                    </li>
                                 ))}
                              </ul>
                           )}
                        </li>
                     );
                  })}
               </ul>
            )}
         </Section>
      </div>
   );
}

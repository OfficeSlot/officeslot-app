import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { db } from "@/db/client";
import { auditLog, users } from "@/db/schema";
import { eq, desc } from "drizzle-orm";

export const instant = false;

async function getAuditLogs(accountId: string) {
   const logs = await db
      .select({
         id: auditLog.id,
         action: auditLog.action,
         actorUserId: auditLog.actorUserId,
         actorEmail: users.email,
         actorName: users.fullName,
         targetType: auditLog.targetType,
         targetId: auditLog.targetId,
         metadata: auditLog.metadata,
         createdAt: auditLog.createdAt,
      })
      .from(auditLog)
      .leftJoin(users, eq(auditLog.actorUserId, users.userId))
      .where(eq(auditLog.accountId, accountId))
      .orderBy(desc(auditLog.createdAt))
      .limit(100);

   return logs;
}

export default async function AuditLogPage() {
   const session = await auth();
   if (!session?.user?.email) {
      redirect("/login");
   }

   const result = await db.select().from(users).where(eq(users.email, session.user.email)).limit(1);
   const user = result[0];

   if (!user) {
      redirect("/login");
   }

   const logs = await getAuditLogs(user.accountId);

   return (
      <div className="p-8">
         <div className="mb-6 flex items-center justify-between">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Audit Log</h1>
            <a
               href="/api/audit-log/export"
               download
               className="rounded-md bg-neutral-900 px-4 py-2 font-medium text-white hover:bg-neutral-800 focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:ring-offset-2 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-neutral-200 dark:focus:ring-neutral-100"
            >
               Export as CSV
            </a>
         </div>

         <div className="rounded-lg border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-950">
            <div className="overflow-x-auto">
               <table className="w-full">
                  <thead className="border-b border-neutral-200 dark:border-neutral-800">
                     <tr>
                        <th className="px-6 py-3 text-left text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                           Timestamp
                        </th>
                        <th className="px-6 py-3 text-left text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                           Actor
                        </th>
                        <th className="px-6 py-3 text-left text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                           Action
                        </th>
                        <th className="px-6 py-3 text-left text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                           Target
                        </th>
                     </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
                     {logs.length === 0 ? (
                        <tr>
                           <td colSpan={4} className="px-6 py-8 text-center text-neutral-500 dark:text-neutral-400">
                              No audit log entries yet
                           </td>
                        </tr>
                     ) : (
                        logs.map((log) => (
                           <tr key={log.id}>
                              <td className="whitespace-nowrap px-6 py-4 text-sm text-neutral-600 dark:text-neutral-400">
                                 {log.createdAt.toLocaleString()}
                              </td>
                              <td className="px-6 py-4 text-sm text-neutral-900 dark:text-neutral-100">
                                 {log.actorName || log.actorEmail || "System"}
                              </td>
                              <td className="px-6 py-4 text-sm text-neutral-900 dark:text-neutral-100">
                                 {log.action.replace(/_/g, " ")}
                              </td>
                              <td className="px-6 py-4 text-sm text-neutral-600 dark:text-neutral-400">
                                 {log.targetType && log.targetId
                                    ? `${log.targetType}: ${log.targetId}`
                                    : "-"}
                              </td>
                           </tr>
                        ))
                     )}
                  </tbody>
               </table>
            </div>
         </div>
      </div>
   );
}

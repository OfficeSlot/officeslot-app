import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { db } from "@/db/client";
import { bookings, desks, users } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { track } from "@/lib/analytics";

export const instant = false;

async function checkInUser(token: string, userId: string, accountId: string) {
   const today = new Date();
   today.setHours(0, 0, 0, 0);

   const desk = await db.select().from(desks).where(eq(desks.checkInToken, token)).limit(1);
   if (!desk[0]) {
      return { success: false, error: "This QR code is not recognized. Please scan the code at your desk or contact support." };
   }

   const booking = await db
      .select()
      .from(bookings)
      .where(
         and(
            eq(bookings.deskId, desk[0].deskId),
            eq(bookings.userId, userId),
            eq(bookings.date, today),
            eq(bookings.status, "active")
         )
      )
      .limit(1);

   if (!booking[0]) {
      return { success: false, error: "No booking found for this desk today" };
   }

   if (booking[0].checkedInAt) {
      return { success: true, alreadyCheckedIn: true, deskName: desk[0].name };
   }

   await db
      .update(bookings)
      .set({ checkedInAt: new Date() })
      .where(eq(bookings.bookingId, booking[0].bookingId));

   await track("check_in", {
      accountId,
      userId,
      platform: "web",
      properties: { bookingId: booking[0].bookingId, deskId: desk[0].deskId },
   });

   return { success: true, alreadyCheckedIn: false, deskName: desk[0].name };
}

export default async function CheckInPage({ params }: { params: Promise<{ token: string }> }) {
   const { token } = await params;
   const session = await auth();
   if (!session?.user?.email) {
      redirect(`/login?callbackUrl=${encodeURIComponent(`/check-in/${token}`)}`);
   }

   const user = await db.select().from(users).where(eq(users.email, session.user.email)).limit(1);
   if (!user[0]) {
      redirect(`/login?callbackUrl=${encodeURIComponent(`/check-in/${token}`)}`);
   }

   const result = await checkInUser(token, user[0].userId, user[0].accountId);

   return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4">
         <div className="max-w-md w-full bg-white dark:bg-gray-800 rounded-lg shadow-md p-8">
            {result.success ? (
               <div className="text-center">
                  <div className="mb-4 text-green-600 dark:text-green-400">
                     <svg
                        className="w-16 h-16 mx-auto"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                     >
                        <path
                           strokeLinecap="round"
                           strokeLinejoin="round"
                           strokeWidth={2}
                           d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                     </svg>
                  </div>
                  <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                     {result.alreadyCheckedIn ? "Already Checked In" : "Check-In Successful"}
                  </h1>
                  <p className="text-gray-600 dark:text-gray-300 mb-6">
                     {result.alreadyCheckedIn
                        ? `You are already checked in to ${result.deskName}`
                        : `You have been checked in to ${result.deskName}`}
                  </p>
                  <a
                     href="/dashboard"
                     className="inline-block bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
                  >
                     Go to Dashboard
                  </a>
               </div>
            ) : (
               <div className="text-center">
                  <div className="mb-4 text-red-600 dark:text-red-400">
                     <svg
                        className="w-16 h-16 mx-auto"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                     >
                        <path
                           strokeLinecap="round"
                           strokeLinejoin="round"
                           strokeWidth={2}
                           d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                     </svg>
                  </div>
                  <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Check-In Failed</h1>
                  <p className="text-gray-600 dark:text-gray-300 mb-6">{result.error}</p>
                  <a
                     href="/dashboard"
                     className="inline-block bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
                  >
                     Go to Dashboard
                  </a>
               </div>
            )}
         </div>
      </div>
   );
}

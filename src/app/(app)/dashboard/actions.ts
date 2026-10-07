"use server";

import { headers } from "next/headers";
import { refresh } from "next/cache";
import { deleteBooking, getBooking } from "@/db/queries/bookings";
import { getPlatformFromUserAgent } from "@/lib/analytics/user-agent";
import { getCurrentUser } from "@/lib/current-user";

export async function cancelBooking(bookingId: string): Promise<{ error?: string }> {
   const user = await getCurrentUser();
   if (!user) {
      return { error: "You are not signed in." };
   }

   const booking = await getBooking(bookingId);
   if (!booking || booking.userId !== user.userId) {
      return { error: "Booking not found." };
   }

   const platform = getPlatformFromUserAgent((await headers()).get("user-agent") || "");
   await deleteBooking(bookingId, user.accountId, user.userId, platform);
   refresh();
   return {};
}

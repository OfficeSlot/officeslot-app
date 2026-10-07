"use server";

import { headers } from "next/headers";
import { refresh } from "next/cache";
import { createRecurringSeries } from "@/db/queries/recurring-bookings";
import { getDeskForAccount } from "@/db/queries/offices";
import { getPlatformFromUserAgent } from "@/lib/analytics/user-agent";
import { getCurrentUser } from "@/lib/current-user";

export type CreateSeriesState = {
   error?: string;
   created?: boolean;
};

const datePattern = /^\d{4}-\d{2}-\d{2}$/;
const timePattern = /^\d{2}:\d{2}$/;

export async function createSeries(_state: CreateSeriesState, formData: FormData): Promise<CreateSeriesState> {
   const user = await getCurrentUser();
   if (!user) {
      return { error: "You are not signed in." };
   }

   const deskId = String(formData.get("desk") ?? "");
   const weekday = Number(formData.get("weekday"));
   const startTime = String(formData.get("startTime") ?? "");
   const endTime = String(formData.get("endTime") ?? "");
   const startDate = String(formData.get("startDate") ?? "");
   const endDate = String(formData.get("endDate") ?? "");

   if (!deskId || !Number.isInteger(weekday) || weekday < 0 || weekday > 6) {
      return { error: "Choose a desk and a weekday." };
   }
   if (!timePattern.test(startTime) || !timePattern.test(endTime) || startTime >= endTime) {
      return { error: "The end time must be after the start time." };
   }
   if (!datePattern.test(startDate) || (endDate && (!datePattern.test(endDate) || endDate < startDate))) {
      return { error: "Choose a valid start date, and an end date after it." };
   }

   const desk = await getDeskForAccount(deskId, user.accountId);
   if (!desk) {
      return { error: "Desk not found." };
   }

   const platform = getPlatformFromUserAgent((await headers()).get("user-agent") || "");
   await createRecurringSeries({
      deskId,
      userId: user.userId,
      weekday,
      startTime,
      endTime,
      startDate: new Date(startDate),
      endDate: endDate ? new Date(endDate) : undefined,
      accountId: user.accountId,
      platform,
   });

   refresh();
   return { created: true };
}

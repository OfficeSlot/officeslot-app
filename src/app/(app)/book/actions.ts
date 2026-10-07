"use server";

import { getAvailableDesks, getFloorForAccount } from "@/db/queries/offices";
import { getCurrentUser } from "@/lib/current-user";

export type AvailableDesk = {
   deskId: string;
   name: string;
};

export async function loadAvailableDesks(floorId: string, date: string): Promise<AvailableDesk[]> {
   const user = await getCurrentUser();
   if (!user || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return [];
   }

   const floor = await getFloorForAccount(floorId, user.accountId);
   if (!floor) {
      return [];
   }

   const desks = await getAvailableDesks(floor.floorId, new Date(date));
   return desks.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
}

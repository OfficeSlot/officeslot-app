import { eq } from "drizzle-orm";
import { db } from "../client";
import { desks, floors, offices, type DeskStatus } from "../schema";

export async function getOfficesByAccount(accountId: string) {
   return db.query.offices.findMany({
      where: eq(offices.accountId, accountId),
      orderBy: (offices, { asc }) => [asc(offices.name)],
   });
}

export async function getFloorsByOffice(officeId: string) {
   return db.query.floors.findMany({
      where: eq(floors.officeId, officeId),
      orderBy: (floors, { asc }) => [asc(floors.floorNumber)],
   });
}

export async function getDesksByFloor(floorId: string) {
   return db.query.desks.findMany({
      where: eq(desks.floorId, floorId),
      orderBy: (desks, { asc }) => [asc(desks.name)],
   });
}

export async function createOffice(data: {
   accountId: string;
   name: string;
   address: string;
   city: string;
   country: string;
   timezone: string;
}) {
   const [office] = await db.insert(offices).values(data).returning();
   return office;
}

export async function createFloor(data: {
   officeId: string;
   name: string;
   floorNumber: number;
   mapUrl?: string;
}) {
   const [floor] = await db.insert(floors).values(data).returning();
   return floor;
}

export async function createDesk(data: {
   floorId: string;
   name: string;
   positionX?: number;
   positionY?: number;
   status?: DeskStatus;
}) {
   const [desk] = await db.insert(desks).values(data).returning();
   return desk;
}

export async function updateDeskStatus(deskId: string, status: DeskStatus) {
   const [desk] = await db
      .update(desks)
      .set({ status })
      .where(eq(desks.deskId, deskId))
      .returning();
   return desk;
}

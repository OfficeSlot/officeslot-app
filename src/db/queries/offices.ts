import { and, count, eq, notInArray } from "drizzle-orm";
import { db } from "../client";
import { bookings, desks, floors, offices, type DeskStatus } from "../schema";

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

export async function getFloorsByAccount(accountId: string) {
   return db
      .select({
         floorId: floors.floorId,
         officeId: floors.officeId,
         name: floors.name,
         floorNumber: floors.floorNumber,
         deskCount: count(desks.deskId),
      })
      .from(floors)
      .innerJoin(offices, eq(floors.officeId, offices.officeId))
      .leftJoin(desks, eq(desks.floorId, floors.floorId))
      .where(eq(offices.accountId, accountId))
      .groupBy(floors.floorId)
      .orderBy(floors.floorNumber);
}

export async function getFloorForAccount(floorId: string, accountId: string) {
   const result = await db
      .select({ floor: floors })
      .from(floors)
      .innerJoin(offices, eq(floors.officeId, offices.officeId))
      .where(and(eq(floors.floorId, floorId), eq(offices.accountId, accountId)))
      .limit(1);
   return result[0]?.floor;
}

export async function getDeskForAccount(deskId: string, accountId: string) {
   const result = await db
      .select({ desk: desks, officeId: offices.officeId })
      .from(desks)
      .innerJoin(floors, eq(desks.floorId, floors.floorId))
      .innerJoin(offices, eq(floors.officeId, offices.officeId))
      .where(and(eq(desks.deskId, deskId), eq(offices.accountId, accountId)))
      .limit(1);
   return result[0];
}

export async function getDesksByAccount(accountId: string) {
   return db
      .select({
         deskId: desks.deskId,
         name: desks.name,
         floorName: floors.name,
         officeName: offices.name,
      })
      .from(desks)
      .innerJoin(floors, eq(desks.floorId, floors.floorId))
      .innerJoin(offices, eq(floors.officeId, offices.officeId))
      .where(eq(offices.accountId, accountId))
      .orderBy(offices.name, floors.floorNumber, desks.name);
}

export async function getAvailableDesks(floorId: string, date: Date) {
   const booked = db.select({ deskId: bookings.deskId }).from(bookings).where(eq(bookings.date, date));
   return db
      .select({ deskId: desks.deskId, name: desks.name })
      .from(desks)
      .where(and(eq(desks.floorId, floorId), eq(desks.status, "available"), notInArray(desks.deskId, booked)))
      .orderBy(desks.name);
}

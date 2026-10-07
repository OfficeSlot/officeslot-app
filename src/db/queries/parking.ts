import { and, eq, gte } from "drizzle-orm";
import { db } from "../client";
import { parkingSpaces, parkingBookings } from "../schema";

export async function getParkingSpacesByOffice(officeId: string) {
   return db.query.parkingSpaces.findMany({
      where: eq(parkingSpaces.officeId, officeId),
      orderBy: (parkingSpaces, { asc }) => [asc(parkingSpaces.label)],
   });
}

export async function getParkingSpaceById(parkingSpaceId: string) {
   return db.query.parkingSpaces.findFirst({
      where: eq(parkingSpaces.parkingSpaceId, parkingSpaceId),
   });
}

export async function createParkingSpace(data: {
   officeId: string;
   label: string;
   type?: "standard" | "accessible";
}) {
   const [space] = await db.insert(parkingSpaces).values(data).returning();
   return space;
}

export async function getAvailableParkingSpaces(officeId: string, date: Date) {
   const booked = await db.query.parkingBookings.findMany({
      where: eq(parkingBookings.date, date),
   });
   const bookedSpaceIds = new Set(booked.map((b) => b.parkingSpaceId));
   const spaces = await getParkingSpacesByOffice(officeId);
   return spaces.filter((space) => !bookedSpaceIds.has(space.parkingSpaceId));
}

export async function createParkingBooking(data: {
   parkingSpaceId: string;
   userId: string;
   date: Date;
}) {
   const [booking] = await db.insert(parkingBookings).values(data).returning();
   return booking;
}

export async function getParkingBookingsByUser(userId: string) {
   return db.query.parkingBookings.findMany({
      where: eq(parkingBookings.userId, userId),
      orderBy: (parkingBookings, { desc }) => [desc(parkingBookings.date)],
      with: {
         parkingSpace: true,
      },
   });
}

export async function getUpcomingParkingBookingsByUser(userId: string, from: Date) {
   return db.query.parkingBookings.findMany({
      where: and(eq(parkingBookings.userId, userId), gte(parkingBookings.date, from)),
      orderBy: (parkingBookings, { asc }) => [asc(parkingBookings.date)],
      with: {
         parkingSpace: {
            with: { office: true },
         },
      },
   });
}

export async function deleteParkingBooking(parkingBookingId: string) {
   await db.delete(parkingBookings).where(eq(parkingBookings.parkingBookingId, parkingBookingId));
}

export async function getParkingBookingBySpaceAndDate(parkingSpaceId: string, date: Date) {
   return db.query.parkingBookings.findFirst({
      where: and(eq(parkingBookings.parkingSpaceId, parkingSpaceId), eq(parkingBookings.date, date)),
   });
}

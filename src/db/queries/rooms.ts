import { eq } from "drizzle-orm";
import { db } from "../client";
import { roomBookings, rooms } from "../schema";
import {
   createOutlookEvent,
   updateOutlookEvent,
   deleteOutlookEvent,
} from "@/lib/outlook";
import { track } from "@/lib/analytics";

export async function createRoomBooking(data: {
   roomId: string;
   userId: string;
   startTime: Date;
   endTime: Date;
   accountId: string;
   platform: "web" | "mobile_web";
}) {
   const result = await db
      .insert(roomBookings)
      .values({
         roomId: data.roomId,
         userId: data.userId,
         startTime: data.startTime,
         endTime: data.endTime,
      })
      .returning();
   const booking = result[0];

   await track("booking_created", {
      accountId: data.accountId,
      userId: data.userId,
      platform: data.platform,
      properties: {
         roomId: data.roomId,
         startTime: data.startTime.toISOString(),
         endTime: data.endTime.toISOString(),
      },
   });

   const room = await db
      .select()
      .from(rooms)
      .where(eq(rooms.roomId, data.roomId))
      .limit(1);

   if (room[0]) {
      const eventId = await createOutlookEvent(`${room[0].name}@example.com`, {
         subject: "Room Booking",
         start: {
            dateTime: data.startTime.toISOString(),
            timeZone: "UTC",
         },
         end: {
            dateTime: data.endTime.toISOString(),
            timeZone: "UTC",
         },
         location: { displayName: room[0].name },
      });

      if (eventId) {
         await db
            .update(roomBookings)
            .set({ outlookEventId: eventId })
            .where(eq(roomBookings.bookingId, booking.bookingId));
      }
   }

   return booking;
}

export async function updateRoomBooking(
   bookingId: string,
   data: { startTime?: Date; endTime?: Date }
) {
   const booking = await getRoomBooking(bookingId);
   if (!booking || !booking.outlookEventId) return;

   const room = await db
      .select()
      .from(rooms)
      .where(eq(rooms.roomId, booking.roomId))
      .limit(1);

   if (room[0]) {
      await updateOutlookEvent(
         `${room[0].name}@example.com`,
         booking.outlookEventId,
         {
            ...(data.startTime && {
               start: {
                  dateTime: data.startTime.toISOString(),
                  timeZone: "UTC",
               },
            }),
            ...(data.endTime && {
               end: {
                  dateTime: data.endTime.toISOString(),
                  timeZone: "UTC",
               },
            }),
         }
      );
   }

   await db
      .update(roomBookings)
      .set(data)
      .where(eq(roomBookings.bookingId, bookingId));
}

export async function deleteRoomBooking(
   bookingId: string,
   accountId: string,
   userId: string,
   platform: "web" | "mobile_web"
) {
   const booking = await getRoomBooking(bookingId);
   if (!booking) return;

   await track("booking_cancelled", {
      platform,
      accountId,
      userId,
      properties: { bookingId, type: "room" },
   });

   if (booking.outlookEventId) {
      const room = await db
         .select()
         .from(rooms)
         .where(eq(rooms.roomId, booking.roomId))
         .limit(1);

      if (room[0]) {
         await deleteOutlookEvent(
            `${room[0].name}@example.com`,
            booking.outlookEventId
         );
      }
   }

   await db.delete(roomBookings).where(eq(roomBookings.bookingId, bookingId));
}

export async function getRoomBooking(bookingId: string) {
   const result = await db
      .select()
      .from(roomBookings)
      .where(eq(roomBookings.bookingId, bookingId))
      .limit(1);
   return result[0];
}

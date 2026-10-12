import "dotenv/config";
import { db } from "./client";
import * as schema from "./schema";
import { and, gte, inArray, lte, sql } from "drizzle-orm";
import { addDays, startOfToday } from "../lib/dates";

const adminEmail = process.env.SEED_ADMIN_EMAIL ?? "admin@officeslot.example";
const adminDomain = adminEmail.split("@")[1];

type Person = { key: string; userId: string; email: string; fullName: string; teamId: string };

const teams = [
   {
      teamId: "tem_demo_product",
      name: "Product",
      zoneId: "zon_demo_product",
      zoneName: "Product Zone",
      floorId: "flr_demo_1",
      deskNumbers: [1, 2, 3, 4, 5, 6],
   },
   {
      teamId: "tem_demo_sales",
      name: "Sales",
      zoneId: "zon_demo_sales",
      zoneName: "Sales Zone",
      floorId: "flr_demo_1",
      deskNumbers: [10, 11, 12, 13, 14, 15],
   },
   {
      teamId: "tem_demo_engineering",
      name: "Engineering",
      zoneId: "zon_demo_engineering",
      zoneName: "Engineering Zone",
      floorId: "flr_demo_2",
      deskNumbers: [16, 17, 18, 19, 20, 21, 22, 23],
   },
];

const colleagues: Array<[name: string, email: string, teamId: string]> = [
   ["Alice Smith", "alice.smith@example.com", "tem_demo_product"],
   ["Bob Jones", "bob.jones@example.com", "tem_demo_sales"],
   ["Carol White", "carol.white@example.com", "tem_demo_engineering"],
   ["Erik Lindqvist", "erik.lindqvist@example.com", "tem_demo_engineering"],
   ["Sara Nilsson", "sara.nilsson@example.com", "tem_demo_product"],
   ["Johan Andersson", "johan.andersson@example.com", "tem_demo_sales"],
   ["Maja Eriksson", "maja.eriksson@example.com", "tem_demo_sales"],
   ["Oskar Holm", "oskar.holm@example.com", "tem_demo_engineering"],
   ["Elin Sjöberg", "elin.sjoberg@example.com", "tem_demo_product"],
   ["Priya Sharma", "priya.sharma@example.com", "tem_demo_engineering"],
   ["Lukas Becker", "lukas.becker@example.com", "tem_demo_engineering"],
   ["Fatima Al-Sayed", "fatima.alsayed@example.com", "tem_demo_sales"],
   ["Mateo García", "mateo.garcia@example.com", "tem_demo_product"],
   ["Linnea Berg", "linnea.berg@example.com", "tem_demo_sales"],
   ["Noah Kim", "noah.kim@example.com", "tem_demo_engineering"],
];

const deskCount = 30;
const desksPerFloor = 15;

/** Share of people who come in on each weekday, Sunday first. */
const attendanceByWeekday = [0, 0.4, 0.8, 0.85, 0.75, 0.35, 0];
const adminAttendance = 0.5;
const cancelRate = 0.06;
const noShowRate = 0.12;

const drivers = ["m6", "m8", "m11", "m13", "admin"];
const accessibleDriver = "m12";
const parkingChance = 0.7;

const deskId = (deskNumber: number) => `dsk_demo_${deskNumber}`;

/** Deterministic value in [0, 1) so a rerun makes the same choices for the same date and person. */
function chance(...parts: string[]): number {
   let hash = 2166136261;
   for (const char of parts.join("|")) {
      hash ^= char.charCodeAt(0);
      hash = Math.imul(hash, 16777619);
   }
   hash ^= hash >>> 16;
   hash = Math.imul(hash, 0x85ebca6b);
   hash ^= hash >>> 13;
   hash = Math.imul(hash, 0xc2b2ae35);
   hash ^= hash >>> 16;
   return (hash >>> 0) / 2 ** 32;
}

function dateKey(date: Date): string {
   const month = String(date.getMonth() + 1).padStart(2, "0");
   const day = String(date.getDate()).padStart(2, "0");
   return `${date.getFullYear()}${month}${day}`;
}

function atTime(date: Date, hours: number, minutes: number): Date {
   const result = new Date(date);
   result.setHours(hours, minutes, 0, 0);
   return result;
}

function isWeekday(date: Date): boolean {
   const day = date.getDay();
   return day !== 0 && day !== 6;
}

async function seed() {
   console.log("Seeding database...");

   const existingAuthUser = await db.query.authUsers.findFirst({
      where: (users, { eq }) => eq(users.email, adminEmail),
   });

   const adminUserId = existingAuthUser?.id ?? "usr_demo_admin";

   await db
      .insert(schema.accounts)
      .values({
         accountId: "acc_demo",
         name: "Demo Company",
         domain: adminDomain,
         plan: "business",
         seatLimit: 50,
         ssoEnforced: 0,
         settings: {
            modules: {
               parking: true,
            },
         },
      })
      .onConflictDoNothing();

   await db
      .insert(schema.offices)
      .values({
         officeId: "ofc_demo_hq",
         accountId: "acc_demo",
         name: "Head Office",
         address: "Kungsgatan 12",
         city: "Stockholm",
         country: "Sweden",
         timezone: "Europe/Stockholm",
      })
      .onConflictDoNothing();

   await db
      .insert(schema.floors)
      .values([
         {
            floorId: "flr_demo_1",
            officeId: "ofc_demo_hq",
            name: "Floor 1",
            floorNumber: 1,
         },
         {
            floorId: "flr_demo_2",
            officeId: "ofc_demo_hq",
            name: "Floor 2",
            floorNumber: 2,
         },
      ])
      .onConflictDoNothing();

   const deskValues = Array.from({ length: deskCount }, (_, i) => {
      const floorNumber = i < desksPerFloor ? 1 : 2;
      const deskOnFloor = (i % desksPerFloor) + 1;
      return {
         deskId: deskId(i + 1),
         floorId: `flr_demo_${floorNumber}`,
         name: `Desk ${floorNumber}.${String(deskOnFloor).padStart(2, "0")}`,
         status: "available" as const,
      };
   });

   await db
      .insert(schema.desks)
      .values(deskValues)
      .onConflictDoUpdate({ target: schema.desks.deskId, set: { name: sql`excluded.name` } });

   await db
      .insert(schema.parkingSpaces)
      .values([
         {
            parkingSpaceId: "prk_demo_1",
            officeId: "ofc_demo_hq",
            label: "P1",
            type: "standard",
         },
         {
            parkingSpaceId: "prk_demo_2",
            officeId: "ofc_demo_hq",
            label: "P2",
            type: "standard",
         },
         {
            parkingSpaceId: "prk_demo_3",
            officeId: "ofc_demo_hq",
            label: "P3",
            type: "standard",
         },
         {
            parkingSpaceId: "prk_demo_4",
            officeId: "ofc_demo_hq",
            label: "P4",
            type: "accessible",
         },
      ])
      .onConflictDoNothing();

   if (!existingAuthUser) {
      await db
         .insert(schema.authUsers)
         .values({
            id: adminUserId,
            email: adminEmail,
            emailVerified: new Date(),
         })
         .onConflictDoNothing();
   }

   await db
      .insert(schema.users)
      .values({
         userId: adminUserId,
         accountId: "acc_demo",
         email: adminEmail,
         fullName: "Demo Admin",
         role: "admin",
         status: "active",
      })
      .onConflictDoNothing();

   const people: Person[] = [
      { key: "admin", userId: adminUserId, email: adminEmail, fullName: "Demo Admin", teamId: "tem_demo_product" },
      ...colleagues.map(([fullName, email, teamId], i) => ({
         key: `m${i + 1}`,
         userId: `usr_demo_member_${i + 1}`,
         email,
         fullName,
         teamId,
      })),
   ];
   const members = people.filter((person) => person.key !== "admin");
   const personByKey = new Map(people.map((person) => [person.key, person]));
   const personByUserId = new Map(people.map((person) => [person.userId, person]));

   await db
      .insert(schema.users)
      .values(
         members.map((member) => ({
            userId: member.userId,
            accountId: "acc_demo",
            email: member.email,
            fullName: member.fullName,
            role: "member" as const,
            status: "active" as const,
         })),
      )
      .onConflictDoNothing();

   await db
      .insert(schema.teams)
      .values(teams.map((team) => ({ teamId: team.teamId, accountId: "acc_demo", name: team.name })))
      .onConflictDoNothing();

   await db
      .insert(schema.zones)
      .values(
         teams.map((team) => ({
            zoneId: team.zoneId,
            floorId: team.floorId,
            teamId: team.teamId,
            name: team.zoneName,
         })),
      )
      .onConflictDoNothing();

   for (const team of teams) {
      await db.execute(
         db
            .update(schema.desks)
            .set({ zoneId: team.zoneId })
            .where(inArray(schema.desks.deskId, team.deskNumbers.map(deskId))),
      );

      await db
         .update(schema.users)
         .set({ teamId: team.teamId })
         .where(
            inArray(
               schema.users.userId,
               people.filter((person) => person.teamId === team.teamId).map((person) => person.userId),
            ),
         );
   }

   const today = startOfToday();

   const nextWeekdays: Date[] = [];
   const currentDate = new Date(today);
   currentDate.setDate(currentDate.getDate() + 1);

   while (nextWeekdays.length < 5) {
      const dayOfWeek = currentDate.getDay();
      if (dayOfWeek !== 0 && dayOfWeek !== 6) {
         nextWeekdays.push(new Date(currentDate));
      }
      currentDate.setDate(currentDate.getDate() + 1);
   }

   const adminBookings = nextWeekdays.map((date, i) => ({
      bookingId: `bkg_demo_admin_${i + 1}`,
      deskId: `dsk_demo_${(i % 10) + 1}`,
      userId: adminUserId,
      date,
      status: "active" as const,
   }));

   await db.insert(schema.bookings).values(adminBookings).onConflictDoNothing();

   const memberBookings = [
      {
         bookingId: "bkg_demo_member_1_1",
         deskId: "dsk_demo_6",
         userId: "usr_demo_member_1",
         date: nextWeekdays[0],
         status: "active" as const,
      },
      {
         bookingId: "bkg_demo_member_2_1",
         deskId: "dsk_demo_7",
         userId: "usr_demo_member_2",
         date: nextWeekdays[0],
         status: "active" as const,
      },
      {
         bookingId: "bkg_demo_member_3_1",
         deskId: "dsk_demo_8",
         userId: "usr_demo_member_3",
         date: nextWeekdays[1],
         status: "active" as const,
      },
      {
         bookingId: "bkg_demo_member_1_2",
         deskId: "dsk_demo_9",
         userId: "usr_demo_member_1",
         date: nextWeekdays[2],
         status: "active" as const,
      },
   ];

   await db.insert(schema.bookings).values(memberBookings).onConflictDoNothing();

   await db
      .insert(schema.parkingBookings)
      .values({
         parkingBookingId: "pbk_demo_admin_1",
         parkingSpaceId: "prk_demo_1",
         userId: adminUserId,
         date: nextWeekdays[0],
      })
      .onConflictDoNothing();

   const seriesStart = addDays(today, -56);
   await db
      .insert(schema.recurringBookings)
      .values([
         {
            seriesId: "rbs_demo_1",
            deskId: deskId(16),
            userId: "usr_demo_member_4",
            weekday: 2,
            startTime: "08:00",
            endTime: "17:00",
            startDate: seriesStart,
         },
         {
            seriesId: "rbs_demo_2",
            deskId: deskId(16),
            userId: "usr_demo_member_4",
            weekday: 4,
            startTime: "08:00",
            endTime: "17:00",
            startDate: seriesStart,
         },
         {
            seriesId: "rbs_demo_3",
            deskId: deskId(12),
            userId: "usr_demo_member_6",
            weekday: 1,
            startTime: "08:30",
            endTime: "16:30",
            startDate: seriesStart,
         },
         {
            seriesId: "rbs_demo_4",
            deskId: deskId(12),
            userId: "usr_demo_member_6",
            weekday: 3,
            startTime: "08:30",
            endTime: "16:30",
            startDate: seriesStart,
            endDate: addDays(today, 84),
         },
      ])
      .onConflictDoNothing();

   const nextTuesday = addDays(today, (2 - today.getDay() + 7) % 7 || 7);
   const lastWednesday = addDays(today, -((today.getDay() - 3 + 7) % 7 || 7));
   await db
      .insert(schema.cancelledOccurrences)
      .values([
         { cancellationId: "cnc_demo_1", seriesId: "rbs_demo_1", date: nextTuesday },
         { cancellationId: "cnc_demo_2", seriesId: "rbs_demo_4", date: lastWednesday },
      ])
      .onConflictDoNothing();

   const seriesIds = ["rbs_demo_1", "rbs_demo_2", "rbs_demo_3", "rbs_demo_4"];
   const [series, cancellations] = await Promise.all([
      db.select().from(schema.recurringBookings).where(inArray(schema.recurringBookings.seriesId, seriesIds)),
      db.select().from(schema.cancelledOccurrences).where(inArray(schema.cancelledOccurrences.seriesId, seriesIds)),
   ]);
   const cancelledOccurrenceKeys = new Set(cancellations.map((c) => `${c.seriesId}|${dateKey(c.date)}`));

   const rangeStart = addDays(today, -14);
   const rangeEnd = addDays(today, 14);
   const allDeskIds = deskValues.map((desk) => desk.deskId);

   const [existingBookings, existingParking] = await Promise.all([
      db
         .select()
         .from(schema.bookings)
         .where(
            and(
               inArray(schema.bookings.deskId, allDeskIds),
               gte(schema.bookings.date, rangeStart),
               lte(schema.bookings.date, rangeEnd),
            ),
         ),
      db
         .select()
         .from(schema.parkingBookings)
         .where(and(gte(schema.parkingBookings.date, rangeStart), lte(schema.parkingBookings.date, rangeEnd))),
   ]);

   const takenDesks = new Set(existingBookings.map((b) => `${b.deskId}|${dateKey(b.date)}`));
   const bookedPeople = new Set(existingBookings.map((b) => `${b.userId}|${dateKey(b.date)}`));
   const peopleInOffice = new Set(
      existingBookings.filter((b) => b.status === "active").map((b) => `${b.userId}|${dateKey(b.date)}`),
   );
   const takenSpaces = new Set(existingParking.map((p) => `${p.parkingSpaceId}|${dateKey(p.date)}`));
   const parkedPeople = new Set(existingParking.map((p) => `${p.userId}|${dateKey(p.date)}`));

   const flexDesks = allDeskIds.filter((id) => !teams.some((team) => team.deskNumbers.map(deskId).includes(id)));
   const now = new Date();

   const newBookings: Array<typeof schema.bookings.$inferInsert> = [];
   const cancelledBookings: Array<{ bookingId: string; deskId: string; userId: string; date: Date }> = [];
   const newParking: Array<typeof schema.parkingBookings.$inferInsert> = [];

   for (let date = new Date(rangeStart); date <= rangeEnd; date = addDays(date, 1)) {
      if (!isWeekday(date)) {
         continue;
      }
      const day = dateKey(date);

      const visitors: Array<{ person: Person; preferredDesk?: string }> = [];
      for (const entry of series) {
         const person = personByUserId.get(entry.userId);
         if (
            person &&
            entry.weekday === date.getDay() &&
            date >= entry.startDate &&
            (!entry.endDate || date <= entry.endDate) &&
            !cancelledOccurrenceKeys.has(`${entry.seriesId}|${day}`)
         ) {
            visitors.push({ person, preferredDesk: entry.deskId });
         }
      }
      for (const person of people) {
         const attendance = person.key === "admin" ? adminAttendance : attendanceByWeekday[date.getDay()];
         if (!visitors.some((v) => v.person === person) && chance(day, person.key, "attend") < attendance) {
            visitors.push({ person });
         }
      }

      for (const { person, preferredDesk } of visitors) {
         if (bookedPeople.has(`${person.userId}|${day}`)) {
            continue;
         }

         const zoneDesks = teams.find((team) => team.teamId === person.teamId)?.deskNumbers.map(deskId) ?? [];
         const byChance = (ids: string[]) =>
            [...ids].sort((a, b) => chance(day, person.key, a) - chance(day, person.key, b));
         const candidates = [...(preferredDesk ? [preferredDesk] : []), ...byChance(zoneDesks), ...byChance(flexDesks)];
         const desk = candidates.find((id) => !takenDesks.has(`${id}|${day}`));
         if (!desk) {
            continue;
         }

         const bookingId = `bkg_demo_${day}_${person.key}`;
         takenDesks.add(`${desk}|${day}`);
         bookedPeople.add(`${person.userId}|${day}`);

         if (!preferredDesk && chance(day, person.key, "cancel") < cancelRate) {
            cancelledBookings.push({ bookingId, deskId: desk, userId: person.userId, date });
            takenDesks.delete(`${desk}|${day}`);
            continue;
         }

         const createdAt = atTime(addDays(date, -(1 + Math.floor(chance(day, person.key, "created") * 10))), 12, 0);
         const checkInTime = atTime(date, 7, 45 + Math.floor(chance(day, person.key, "checkin") * 90));
         const isPast = date < today;
         const noShow = isPast && chance(day, person.key, "noshow") < noShowRate;
         const checkedIn = !noShow && date <= today && checkInTime <= now;

         newBookings.push({
            bookingId,
            deskId: desk,
            userId: person.userId,
            date,
            status: noShow ? "released" : "active",
            checkedInAt: checkedIn ? checkInTime : null,
            createdAt: createdAt < now ? createdAt : now,
         });
         if (!noShow) {
            peopleInOffice.add(`${person.userId}|${day}`);
         }
      }

      const parkers = [...drivers, accessibleDriver]
         .map((key) => personByKey.get(key))
         .filter((person): person is Person => person !== undefined)
         .filter(
            (person) =>
               peopleInOffice.has(`${person.userId}|${day}`) &&
               !parkedPeople.has(`${person.userId}|${day}`) &&
               chance(day, person.key, "parking") < parkingChance,
         );
      for (const person of parkers) {
         const spaces = person.key === accessibleDriver ? ["prk_demo_4"] : ["prk_demo_1", "prk_demo_2", "prk_demo_3"];
         const space = spaces.find((id) => !takenSpaces.has(`${id}|${day}`));
         if (!space) {
            continue;
         }
         takenSpaces.add(`${space}|${day}`);
         parkedPeople.add(`${person.userId}|${day}`);
         newParking.push({
            parkingBookingId: `pbk_demo_${day}_${person.key}`,
            parkingSpaceId: space,
            userId: person.userId,
            date,
         });
      }
   }

   if (newBookings.length > 0) {
      await db.insert(schema.bookings).values(newBookings).onConflictDoNothing();
   }
   if (newParking.length > 0) {
      await db.insert(schema.parkingBookings).values(newParking).onConflictDoNothing();
   }

   const daysAgo = (days: number, hours = 9, minutes = 0) => atTime(addDays(today, -days), hours, minutes);
   const notInFuture = (date: Date) => (date < now ? date : new Date(now.getTime() - 60 * 60 * 1000));

   const auditEntries: Array<Omit<typeof schema.auditLog.$inferInsert, "accountId">> = [
      {
         id: "aud_demo_settings_parking",
         action: "account_settings_changed",
         actorUserId: adminUserId,
         targetType: "account",
         targetId: "acc_demo",
         metadata: { settings: { modules: { parking: true } } },
         createdAt: daysAgo(45, 10, 12),
      },
      {
         id: "aud_demo_flag_team_zones",
         action: "feature_flag_enabled",
         actorUserId: adminUserId,
         targetType: "feature_flag",
         targetId: "team_zones",
         metadata: { flagName: "team_zones" },
         createdAt: daysAgo(44, 14, 3),
      },
      {
         id: "aud_demo_flag_ai_desk_suggest",
         action: "feature_flag_enabled",
         actorUserId: adminUserId,
         targetType: "feature_flag",
         targetId: "ai_desk_suggest",
         metadata: { flagName: "ai_desk_suggest" },
         createdAt: daysAgo(30, 9, 41),
      },
      ...members.slice(-3).map((person, i) => {
         return {
            id: `aud_demo_invite_${person.key}`,
            action: "user_invited" as const,
            actorUserId: adminUserId,
            targetType: "user",
            targetId: person.userId,
            metadata: { email: person.email, fullName: person.fullName },
            createdAt: daysAgo(21 - i * 3, 11, 20 + i * 7),
         };
      }),
      {
         id: "aud_demo_signin_admin",
         action: "user_signed_in",
         actorUserId: adminUserId,
         targetType: "user",
         targetId: adminUserId,
         createdAt: notInFuture(atTime(today, 8, 2)),
      },
      {
         id: "aud_demo_signin_m1",
         action: "user_signed_in",
         actorUserId: "usr_demo_member_1",
         targetType: "user",
         targetId: "usr_demo_member_1",
         createdAt: daysAgo(1, 8, 17),
      },
   ];

   const releasedBookings = newBookings.filter((b) => b.status === "released").slice(-4);
   for (const booking of releasedBookings) {
      auditEntries.push({
         id: `aud_demo_released_${booking.bookingId}`,
         action: "booking_released",
         actorUserId: booking.userId,
         targetType: "booking",
         targetId: booking.bookingId,
         metadata: { deskId: booking.deskId, reason: "auto_release" },
         createdAt: atTime(booking.date, 10, 0),
      });
   }

   for (const booking of cancelledBookings.slice(-4)) {
      const day = dateKey(booking.date);
      const cancelledOn = addDays(
         booking.date < today ? booking.date : today,
         -1 - Math.floor(chance(day, "cancelled") * 3),
      );
      auditEntries.push({
         id: `aud_demo_cancelled_${booking.bookingId}`,
         action: "booking_cancelled",
         actorUserId: booking.userId,
         targetType: "booking",
         targetId: booking.bookingId,
         createdAt: atTime(
            cancelledOn,
            8 + Math.floor(chance(day, "hour") * 9),
            Math.floor(chance(day, "minute") * 60),
         ),
      });
   }

   const upcomingCreated = newBookings.filter((b) => b.date > today).slice(0, 3);
   for (const booking of upcomingCreated) {
      auditEntries.push({
         id: `aud_demo_created_${booking.bookingId}`,
         action: "booking_created",
         actorUserId: booking.userId,
         targetType: "booking",
         targetId: booking.bookingId,
         metadata: { deskId: booking.deskId, date: booking.date.toISOString() },
         createdAt: booking.createdAt,
      });
   }

   await db
      .insert(schema.auditLog)
      .values(auditEntries.map((entry) => ({ ...entry, accountId: "acc_demo" })))
      .onConflictDoNothing();

   await db
      .insert(schema.featureFlags)
      .values([
         {
            flagId: "flg_demo_team_zones",
            accountId: "acc_demo",
            flagName: "team_zones",
         },
         {
            flagId: "flg_demo_ai_desk_suggest",
            accountId: "acc_demo",
            flagName: "ai_desk_suggest",
         },
      ])
      .onConflictDoNothing();

   const releasedCount = newBookings.filter((b) => b.status === "released").length;
   const checkedInCount = newBookings.filter((b) => b.checkedInAt).length;

   console.log("✓ Seed completed successfully");
   console.log(`  Admin email: ${adminEmail}`);
   console.log(`  Account: Demo Company (acc_demo)`);
   console.log(`  Office: Head Office (ofc_demo_hq), Floor 1 and Floor 2`);
   console.log(`  Desks: ${deskCount} (Desk 1.01-1.15, Desk 2.01-2.15)`);
   console.log(`  Parking: P1-P4`);
   console.log(`  Users: 1 admin + ${members.length} members in ${teams.map((team) => team.name).join(", ")}`);
   console.log(`  Recurring series: ${series.length}`);
   console.log(
      `  Desk bookings added: ${newBookings.length} (${checkedInCount} checked in, ${releasedCount} released), ${cancelledBookings.length} cancelled`,
   );
   console.log(`  Parking bookings added: ${newParking.length}`);
   console.log(`  Audit log entries: ${auditEntries.length}`);
   console.log(`  Feature flags: team_zones, ai_desk_suggest`);
}

seed()
   .catch((error) => {
      console.error("Seed failed:", error);
      process.exit(1);
   })
   .finally(() => {
      process.exit(0);
   });

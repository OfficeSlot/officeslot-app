import "dotenv/config";
import { db } from "./client";
import * as schema from "./schema";
import { inArray } from "drizzle-orm";

const adminEmail = process.env.SEED_ADMIN_EMAIL ?? "admin@officeslot.example";
const adminDomain = adminEmail.split("@")[1];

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
      .values({
         floorId: "flr_demo_1",
         officeId: "ofc_demo_hq",
         name: "Floor 1",
         floorNumber: 1,
      })
      .onConflictDoNothing();

   const deskValues = Array.from({ length: 10 }, (_, i) => ({
      deskId: `dsk_demo_${i + 1}`,
      floorId: "flr_demo_1",
      name: `D${i + 1}`,
      status: "available" as const,
   }));

   await db.insert(schema.desks).values(deskValues).onConflictDoNothing();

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

   await db
      .insert(schema.users)
      .values([
         {
            userId: "usr_demo_member_1",
            accountId: "acc_demo",
            email: "alice.smith@example.com",
            fullName: "Alice Smith",
            role: "member",
            status: "active",
         },
         {
            userId: "usr_demo_member_2",
            accountId: "acc_demo",
            email: "bob.jones@example.com",
            fullName: "Bob Jones",
            role: "member",
            status: "active",
         },
         {
            userId: "usr_demo_member_3",
            accountId: "acc_demo",
            email: "carol.white@example.com",
            fullName: "Carol White",
            role: "member",
            status: "active",
         },
      ])
      .onConflictDoNothing();

   await db
      .insert(schema.teams)
      .values({
         teamId: "tem_demo_product",
         accountId: "acc_demo",
         name: "Product",
      })
      .onConflictDoNothing();

   await db
      .insert(schema.zones)
      .values({
         zoneId: "zon_demo_product",
         floorId: "flr_demo_1",
         teamId: "tem_demo_product",
         name: "Product Zone",
      })
      .onConflictDoNothing();

   await db.execute(
      db
         .update(schema.desks)
         .set({ zoneId: "zon_demo_product" })
         .where(inArray(schema.desks.deskId, ["dsk_demo_1", "dsk_demo_2", "dsk_demo_3", "dsk_demo_4"])),
   );

   await db
      .update(schema.users)
      .set({ teamId: "tem_demo_product" })
      .where(inArray(schema.users.userId, [adminUserId, "usr_demo_member_1"]));

   const today = new Date();
   today.setHours(0, 0, 0, 0);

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

   console.log("✓ Seed completed successfully");
   console.log(`  Admin email: ${adminEmail}`);
   console.log(`  Account: Demo Company (acc_demo)`);
   console.log(`  Office: Head Office (ofc_demo_hq)`);
   console.log(`  Desks: D1-D10`);
   console.log(`  Parking: P1-P4`);
   console.log(`  Users: 1 admin + 3 members`);
   console.log(`  Bookings: ${adminBookings.length + memberBookings.length} desk, 1 parking`);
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

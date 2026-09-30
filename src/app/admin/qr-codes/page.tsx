import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { db } from "@/db/client";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getOfficesByAccount, getFloorsByOffice, getDesksByFloor } from "@/db/queries/offices";
import QRCodesClient from "./page-client";

export const instant = false;

export default async function QRCodesPage() {
   const session = await auth();
   if (!session?.user?.email) {
      redirect("/login");
   }

   const user = await db.select().from(users).where(eq(users.email, session.user.email)).limit(1);
   if (!user[0] || user[0].role !== "admin") {
      redirect("/dashboard");
   }

   const offices = await getOfficesByAccount(user[0].accountId);

   const officesWithFloorsAndDesks = await Promise.all(
      offices.map(async (office) => {
         const floors = await getFloorsByOffice(office.officeId);
         const floorsWithDesks = await Promise.all(
            floors.map(async (floor) => {
               const desks = await getDesksByFloor(floor.floorId);
               return {
                  ...floor,
                  desks: desks.map((desk) => ({
                     deskId: desk.deskId,
                     name: desk.name,
                     checkInToken: desk.checkInToken,
                  })),
               };
            })
         );
         return {
            ...office,
            floors: floorsWithDesks,
         };
      })
   );

   return (
      <div className="p-8">
         <h1 className="text-3xl font-bold mb-6 text-gray-900 dark:text-white">Desk QR Codes</h1>
         <QRCodesClient offices={officesWithFloorsAndDesks} baseUrl={process.env.AUTH_URL || ""} />
      </div>
   );
}

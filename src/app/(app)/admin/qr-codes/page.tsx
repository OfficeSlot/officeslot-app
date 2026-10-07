import { requireAdmin } from "@/lib/current-user";
import { getOfficesByAccount, getFloorsByOffice, getDesksByFloor } from "@/db/queries/offices";
import QRCodesClient from "./page-client";

export const instant = false;

export default async function QRCodesPage() {
   const user = await requireAdmin();
   const offices = await getOfficesByAccount(user.accountId);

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
      <div>
         <h1 className="text-3xl font-bold mb-6 text-gray-900 dark:text-white">Desk QR Codes</h1>
         <QRCodesClient offices={officesWithFloorsAndDesks} baseUrl={process.env.AUTH_URL || ""} />
      </div>
   );
}

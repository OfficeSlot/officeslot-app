import { requireCurrentUser } from "@/lib/current-user";
import { isFeatureEnabled } from "@/lib/feature-flags";
import { hasParkingModule } from "@/lib/account-modules";
import { getFloorsByAccount, getOfficesByAccount } from "@/db/queries/offices";
import BookPageClient from "./page-client";

export const instant = false;

export default async function BookPage() {
   const user = await requireCurrentUser();

   const [suggestEnabled, offices, floors] = await Promise.all([
      isFeatureEnabled(user.accountId, "ai_desk_suggest"),
      getOfficesByAccount(user.accountId),
      getFloorsByAccount(user.accountId),
   ]);

   return (
      <BookPageClient
         suggestEnabled={suggestEnabled}
         parkingEnabled={hasParkingModule(user.account.settings)}
         offices={offices.map((office) => ({
            officeId: office.officeId,
            name: office.name,
            floors: floors
               .filter((floor) => floor.officeId === office.officeId)
               .map((floor) => ({ floorId: floor.floorId, name: floor.name })),
         }))}
         today={new Date().toISOString().split("T")[0]}
      />
   );
}

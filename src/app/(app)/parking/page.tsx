import { redirect } from "next/navigation";
import { requireCurrentUser } from "@/lib/current-user";
import { hasParkingModule } from "@/lib/account-modules";
import { getOfficesByAccount } from "@/db/queries/offices";
import ParkingPageClient from "./page-client";

export const instant = false;

export default async function BookParkingPage() {
   const user = await requireCurrentUser();

   if (!hasParkingModule(user.account.settings)) {
      redirect("/dashboard");
   }

   const offices = await getOfficesByAccount(user.accountId);

   return (
      <ParkingPageClient
         offices={offices.map((office) => ({ officeId: office.officeId, name: office.name }))}
         today={new Date().toISOString().split("T")[0]}
      />
   );
}

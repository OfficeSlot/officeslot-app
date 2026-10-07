import { redirect } from "next/navigation";
import { auth, signOut } from "@/lib/auth";
import { getCurrentUser } from "@/lib/current-user";
import { hasParkingModule } from "@/lib/account-modules";
import { isFeatureEnabled } from "@/lib/feature-flags";
import AppNav, { type NavLink } from "./app-nav";

export const instant = false;

export default async function SignedInLayout({ children }: { children: React.ReactNode }) {
   const session = await auth();
   if (!session?.user) {
      redirect("/login");
   }

   const user = await getCurrentUser(session);
   const links: NavLink[] = [{ href: "/dashboard", label: "Dashboard" }];

   if (user) {
      links.push({ href: "/book", label: "Book a desk" });
      if (hasParkingModule(user.account.settings)) {
         links.push({ href: "/parking", label: "Parking" });
      }
      links.push({ href: "/recurring-bookings", label: "Recurring bookings" });
      if (await isFeatureEnabled(user.accountId, "team_zones")) {
         links.push({ href: "/team", label: "My team" });
      }
      if (user.role === "admin") {
         links.push({ href: "/admin", label: "Admin" });
      }
   }

   async function signOutAction() {
      "use server";
      await signOut({ redirectTo: "/login" });
   }

   return (
      <div className="min-h-screen">
         <AppNav
            links={links}
            userName={user?.fullName ?? session.user.email ?? ""}
            signOutAction={signOutAction}
         />
         <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
      </div>
   );
}

import { redirect } from "next/navigation";
import { auth, signOut } from "@/lib/auth";

export const instant = false;

export default async function DashboardLayout({
   children,
}: {
   children: React.ReactNode;
}) {
   const session = await auth();

   if (!session?.user) {
      redirect("/login");
   }

   return (
      <div className="min-h-screen">
         <header className="border-b border-neutral-200 dark:border-neutral-800">
            <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
               <h1 className="text-xl font-semibold">OfficeSlot</h1>
               <form
                  action={async () => {
                     "use server";
                     await signOut();
                  }}
               >
                  <button
                     type="submit"
                     className="rounded-md border border-neutral-300 px-3 py-1 text-sm hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-900"
                  >
                     Sign out
                  </button>
               </form>
            </div>
         </header>
         <main className="mx-auto max-w-7xl px-4 py-8">{children}</main>
      </div>
   );
}

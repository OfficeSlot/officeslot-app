import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

export const instant = false;

export default async function SsoSettingsPage() {
   const session = await auth();
   if (!session?.user) {
      redirect("/login");
   }

   return (
      <div className="p-8">
         <h1 className="mb-6 text-3xl font-bold text-gray-900 dark:text-white">SSO Settings</h1>
         <div className="space-y-6">
            <div className="rounded-lg border border-neutral-200 bg-white p-6 dark:border-neutral-800 dark:bg-neutral-950">
               <h2 className="mb-4 text-xl font-semibold">SAML Configuration</h2>
               <form className="space-y-4">
                  <div>
                     <label htmlFor="idpEntityId" className="block text-sm font-medium text-neutral-900 dark:text-neutral-100">
                        IdP Entity ID
                     </label>
                     <input
                        id="idpEntityId"
                        name="idpEntityId"
                        type="text"
                        className="mt-1 block w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-neutral-900 placeholder-neutral-400 focus:border-neutral-900 focus:outline-none focus:ring-1 focus:ring-neutral-900 dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-100 dark:placeholder-neutral-500 dark:focus:border-neutral-100 dark:focus:ring-neutral-100"
                        placeholder="https://sts.windows.net/..."
                     />
                  </div>
                  <div>
                     <label htmlFor="ssoUrl" className="block text-sm font-medium text-neutral-900 dark:text-neutral-100">
                        SSO URL
                     </label>
                     <input
                        id="ssoUrl"
                        name="ssoUrl"
                        type="url"
                        className="mt-1 block w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-neutral-900 placeholder-neutral-400 focus:border-neutral-900 focus:outline-none focus:ring-1 focus:ring-neutral-900 dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-100 dark:placeholder-neutral-500 dark:focus:border-neutral-100 dark:focus:ring-neutral-100"
                        placeholder="https://login.microsoftonline.com/..."
                     />
                  </div>
                  <div>
                     <label htmlFor="certificate" className="block text-sm font-medium text-neutral-900 dark:text-neutral-100">
                        Certificate
                     </label>
                     <textarea
                        id="certificate"
                        name="certificate"
                        rows={6}
                        className="mt-1 block w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-neutral-900 placeholder-neutral-400 focus:border-neutral-900 focus:outline-none focus:ring-1 focus:ring-neutral-900 dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-100 dark:placeholder-neutral-500 dark:focus:border-neutral-100 dark:focus:ring-neutral-100"
                        placeholder="-----BEGIN CERTIFICATE-----&#10;...&#10;-----END CERTIFICATE-----"
                     />
                  </div>
                  <div className="flex items-center">
                     <input
                        id="ssoEnforced"
                        name="ssoEnforced"
                        type="checkbox"
                        className="h-4 w-4 rounded border-neutral-300 text-neutral-900 focus:ring-neutral-900 dark:border-neutral-700 dark:focus:ring-neutral-100"
                     />
                     <label htmlFor="ssoEnforced" className="ml-2 block text-sm text-neutral-900 dark:text-neutral-100">
                        Enforce SSO for all users
                     </label>
                  </div>
                  <button
                     type="submit"
                     className="rounded-md bg-neutral-900 px-4 py-2 font-medium text-white hover:bg-neutral-800 focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:ring-offset-2 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-neutral-200 dark:focus:ring-neutral-100"
                  >
                     Save Settings
                  </button>
               </form>
            </div>
         </div>
      </div>
   );
}

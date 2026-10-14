import { demoAccountId, requireAdmin } from "@/lib/current-user";

export const instant = false;

export default async function SsoSettingsPage() {
   const user = await requireAdmin();
   const locked = user.accountId === demoAccountId;
   const lockedValues = locked ? user.account : undefined;

   return (
      <div>
         <h1 className="mb-6 text-3xl font-bold text-gray-900 dark:text-white">Single sign-on settings</h1>
         <div className="space-y-6">
            <div className="rounded-lg border border-neutral-200 bg-white p-6 dark:border-neutral-800 dark:bg-neutral-950">
               <h2 className="mb-4 text-xl font-semibold">Single sign-on configuration</h2>
               {locked && (
                  <p className="mb-4 rounded-md border border-neutral-200 bg-neutral-50 px-3 py-2 text-sm text-neutral-700 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300">
                     Single sign-on settings are locked in the demo workspace.
                  </p>
               )}
               <form className="space-y-4">
                  <fieldset disabled={locked} className="space-y-4 disabled:opacity-60">
                     <div>
                        <label
                           htmlFor="idpEntityId"
                           className="block text-sm font-medium text-neutral-900 dark:text-neutral-100"
                        >
                           Identity provider entity identifier
                        </label>
                        <input
                           id="idpEntityId"
                           name="idpEntityId"
                           type="text"
                           className="mt-1 block w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-neutral-900 placeholder-neutral-400 focus:border-neutral-900 focus:outline-none focus:ring-1 focus:ring-neutral-900 dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-100 dark:placeholder-neutral-500 dark:focus:border-neutral-100 dark:focus:ring-neutral-100"
                           placeholder="https://sts.windows.net/..."
                           defaultValue={lockedValues?.ssoIdpEntityId ?? undefined}
                        />
                     </div>
                     <div>
                        <label
                           htmlFor="ssoUrl"
                           className="block text-sm font-medium text-neutral-900 dark:text-neutral-100"
                        >
                           Single sign-on URL
                        </label>
                        <input
                           id="ssoUrl"
                           name="ssoUrl"
                           type="url"
                           className="mt-1 block w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-neutral-900 placeholder-neutral-400 focus:border-neutral-900 focus:outline-none focus:ring-1 focus:ring-neutral-900 dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-100 dark:placeholder-neutral-500 dark:focus:border-neutral-100 dark:focus:ring-neutral-100"
                           placeholder="https://login.microsoftonline.com/..."
                           defaultValue={lockedValues?.ssoUrl ?? undefined}
                        />
                     </div>
                     <div>
                        <label
                           htmlFor="certificate"
                           className="block text-sm font-medium text-neutral-900 dark:text-neutral-100"
                        >
                           Certificate
                        </label>
                        <textarea
                           id="certificate"
                           name="certificate"
                           rows={6}
                           className="mt-1 block w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-neutral-900 placeholder-neutral-400 focus:border-neutral-900 focus:outline-none focus:ring-1 focus:ring-neutral-900 dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-100 dark:placeholder-neutral-500 dark:focus:border-neutral-100 dark:focus:ring-neutral-100"
                           placeholder="-----BEGIN CERTIFICATE-----&#10;...&#10;-----END CERTIFICATE-----"
                           defaultValue={lockedValues?.ssoCertificate ?? undefined}
                        />
                     </div>
                     <div className="flex items-center">
                        <input
                           id="ssoEnforced"
                           name="ssoEnforced"
                           type="checkbox"
                           defaultChecked={lockedValues ? lockedValues.ssoEnforced !== 0 : undefined}
                           className="h-4 w-4 rounded border-neutral-300 text-neutral-900 focus:ring-neutral-900 dark:border-neutral-700 dark:focus:ring-neutral-100"
                        />
                        <label
                           htmlFor="ssoEnforced"
                           className="ml-2 block text-sm text-neutral-900 dark:text-neutral-100"
                        >
                           Enforce single sign-on for all users
                        </label>
                     </div>
                  </fieldset>
                  {!locked && (
                     <button
                        type="submit"
                        className="rounded-md bg-neutral-900 px-4 py-2 font-medium text-white hover:bg-neutral-800 focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:ring-offset-2 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-neutral-200 dark:focus:ring-neutral-100"
                     >
                        Save Settings
                     </button>
                  )}
               </form>
            </div>
         </div>
      </div>
   );
}

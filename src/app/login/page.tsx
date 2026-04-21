import { checkSsoRequired, requestMagicLink } from "./actions";

export const instant = false;

export default async function LoginPage({
   searchParams,
}: {
   searchParams: Promise<{ email?: string }>;
}) {
   const params = await searchParams;
   const email = params.email;
   const ssoRequired = email ? await checkSsoRequired(email) : null;

   return (
      <main className="flex min-h-screen items-center justify-center p-4">
         <div className="w-full max-w-md space-y-8">
            <div className="text-center">
               <h1 className="text-4xl font-semibold tracking-tight">OfficeSlot</h1>
               <p className="mt-2 text-neutral-600 dark:text-neutral-400">Sign in to your account</p>
            </div>

            {ssoRequired && (
               <div className="rounded-md bg-yellow-50 p-4 dark:bg-yellow-900/20">
                  <p className="text-sm text-yellow-800 dark:text-yellow-200">
                     Your organization requires single sign-on (SSO). Please contact your administrator to sign in.
                  </p>
               </div>
            )}

            <form action={requestMagicLink} className="mt-8 space-y-6">
               <input type="hidden" name="redirectTo" value="/dashboard" />
               <div>
                  <label htmlFor="email" className="block text-sm font-medium text-neutral-900 dark:text-neutral-100">
                     Email address
                  </label>
                  <input
                     id="email"
                     name="email"
                     type="email"
                     autoComplete="email"
                     required
                     defaultValue={email}
                     disabled={!!ssoRequired}
                     className="mt-1 block w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-neutral-900 placeholder-neutral-400 focus:border-neutral-900 focus:outline-none focus:ring-1 focus:ring-neutral-900 disabled:cursor-not-allowed disabled:opacity-50 dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-100 dark:placeholder-neutral-500 dark:focus:border-neutral-100 dark:focus:ring-neutral-100"
                     placeholder="you@company.com"
                  />
               </div>

               <button
                  type="submit"
                  disabled={!!ssoRequired}
                  className="w-full rounded-md bg-neutral-900 px-4 py-2 font-medium text-white hover:bg-neutral-800 focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-neutral-200 dark:focus:ring-neutral-100"
               >
                  Sign in with Email
               </button>
            </form>
         </div>
      </main>
   );
}

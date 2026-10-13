import { signInWithEmail } from "./actions";

export const instant = false;

export default async function LoginPage({
   searchParams,
}: {
   searchParams: Promise<{ email?: string; error?: string }>;
}) {
   const params = await searchParams;

   return (
      <main className="flex min-h-screen items-center justify-center p-4">
         <div className="w-full max-w-md space-y-8">
            <div className="text-center">
               <h1 className="text-4xl font-semibold tracking-tight">OfficeSlot</h1>
               <p className="mt-2 text-neutral-600 dark:text-neutral-400">Sign in to your account</p>
            </div>

            {params.error && (
               <div className="rounded-md bg-red-50 p-4 dark:bg-red-900/20">
                  <p className="text-sm text-red-800 dark:text-red-200">Enter a valid email address.</p>
               </div>
            )}

            <form action={signInWithEmail} className="mt-8 space-y-6">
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
                     defaultValue={params.email}
                     className="mt-1 block w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-neutral-900 placeholder-neutral-400 focus:border-neutral-900 focus:outline-none focus:ring-1 focus:ring-neutral-900 dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-100 dark:placeholder-neutral-500 dark:focus:border-neutral-100 dark:focus:ring-neutral-100"
                     placeholder="you@company.com"
                  />
               </div>

               <button
                  type="submit"
                  className="w-full rounded-md bg-neutral-900 px-4 py-2 font-medium text-white hover:bg-neutral-800 focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:ring-offset-2 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-neutral-200 dark:focus:ring-neutral-100"
               >
                  Sign in
               </button>
            </form>
         </div>
      </main>
   );
}

import Link from "next/link";

export default function Home() {
   return (
      <main className="flex min-h-screen items-center justify-center p-4">
         <div className="text-center">
            <h1 className="text-5xl font-semibold tracking-tight">OfficeSlot</h1>
            <p className="mt-4 text-lg text-neutral-600 dark:text-neutral-400">
               Hybrid office management for modern teams
            </p>
            <Link
               href="/login"
               className="mt-8 inline-block rounded-md bg-neutral-900 px-6 py-3 font-medium text-white hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-neutral-200"
            >
               Sign in
            </Link>
         </div>
      </main>
   );
}

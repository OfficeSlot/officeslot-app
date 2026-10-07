"use client";

// Header navigation for signed-in pages, with a collapsible menu on small screens.

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

export type NavLink = {
   href: string;
   label: string;
};

export type AppNavProps = {
   links: NavLink[];
   userName: string;
   signOutAction: () => Promise<void>;
};

function isActive(pathname: string, href: string) {
   return pathname === href || pathname.startsWith(`${href}/`);
}

export default function AppNav({ links, userName, signOutAction }: AppNavProps) {
   const pathname = usePathname();
   const [menuOpen, setMenuOpen] = useState(false);

   const linkClass = (href: string) =>
      isActive(pathname, href)
         ? "rounded-md bg-neutral-900 px-3 py-2 text-sm font-medium text-white dark:bg-neutral-100 dark:text-neutral-900"
         : "rounded-md px-3 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-900";

   const signOutForm = (
      <form action={signOutAction}>
         <button
            type="submit"
            className="rounded-md border border-neutral-300 px-3 py-1.5 text-sm hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-900"
         >
            Sign out
         </button>
      </form>
   );

   return (
      <header className="border-b border-neutral-200 dark:border-neutral-800">
         <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
            <div className="flex items-center gap-6">
               <Link href="/dashboard" className="text-lg font-semibold">
                  OfficeSlot
               </Link>
               <nav className="hidden items-center gap-1 lg:flex">
                  {links.map((link) => (
                     <Link
                        key={link.href}
                        href={link.href}
                        className={linkClass(link.href)}
                        aria-current={isActive(pathname, link.href) ? "page" : undefined}
                     >
                        {link.label}
                     </Link>
                  ))}
               </nav>
            </div>
            <div className="hidden items-center gap-3 lg:flex">
               <span className="text-sm text-neutral-600 dark:text-neutral-400">{userName}</span>
               {signOutForm}
            </div>
            <button
               type="button"
               onClick={() => setMenuOpen((open) => !open)}
               aria-expanded={menuOpen}
               aria-controls="mobile-nav"
               className="rounded-md border border-neutral-300 px-3 py-1.5 text-sm lg:hidden dark:border-neutral-700"
            >
               {menuOpen ? "Close" : "Menu"}
            </button>
         </div>
         {menuOpen && (
            <div id="mobile-nav" className="border-t border-neutral-200 px-4 py-3 lg:hidden dark:border-neutral-800">
               <nav className="flex flex-col gap-1">
                  {links.map((link) => (
                     <Link
                        key={link.href}
                        href={link.href}
                        onClick={() => setMenuOpen(false)}
                        className={linkClass(link.href)}
                        aria-current={isActive(pathname, link.href) ? "page" : undefined}
                     >
                        {link.label}
                     </Link>
                  ))}
               </nav>
               <div className="mt-3 flex items-center justify-between border-t border-neutral-200 pt-3 dark:border-neutral-800">
                  <span className="text-sm text-neutral-600 dark:text-neutral-400">{userName}</span>
                  {signOutForm}
               </div>
            </div>
         )}
      </header>
   );
}

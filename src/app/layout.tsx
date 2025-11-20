import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
   title: "OfficeSlot",
   description: "Hybrid office management for modern teams",
};

export default function RootLayout({
   children,
}: {
   children: React.ReactNode;
}) {
   return (
      <html lang="en">
         <body className="bg-white text-neutral-900 antialiased dark:bg-neutral-950 dark:text-neutral-50">
            {children}
         </body>
      </html>
   );
}

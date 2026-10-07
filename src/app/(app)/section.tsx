// Bordered card with a heading, used to group content on signed-in pages.

export type SectionProps = {
   title: string;
   action?: React.ReactNode;
   children: React.ReactNode;
};

export default function Section({ title, action, children }: SectionProps) {
   return (
      <section className="rounded-lg border border-neutral-200 bg-white p-6 dark:border-neutral-800 dark:bg-neutral-950">
         <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-semibold">{title}</h2>
            {action}
         </div>
         {children}
      </section>
   );
}

export function EmptyText({ children }: { children: React.ReactNode }) {
   return <p className="text-sm text-neutral-600 dark:text-neutral-400">{children}</p>;
}

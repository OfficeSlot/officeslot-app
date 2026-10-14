import type { Metadata } from "next";

export const metadata: Metadata = {
   title: "OfficeSlot – Product",
};

export default function ProductPage() {
   return (
      <div className="min-h-screen bg-[#f5f7f6] text-[#1f2933]">
         <div className="mx-auto max-w-[760px] px-[22px] py-7 pb-10">
            <header className="mb-[22px] border-b-[3px] border-[#1f7a6d] pb-3.5">
               <div className="text-[28px] font-bold leading-none tracking-[-0.5px] text-[#1f7a6d]">
                  OfficeSlot
               </div>
               <div className="mt-0.5 text-[17px] text-[#52606d]">
                  Desk, room and parking booking for the hybrid office
               </div>
            </header>

            <h2 className="mb-2.5 mt-[26px] text-[15px] uppercase tracking-[1px] text-[#1f7a6d]">
               What OfficeSlot is
            </h2>
            <p className="mb-2.5">
               OfficeSlot is a Swedish B2B SaaS that helps companies run hybrid offices. Employees book a desk, a meeting room or a parking space in a few clicks. Facility managers see how the office is actually used and plan space accordingly.
            </p>
            <p className="mb-2.5">
               OfficeSlot launched version 1.0 in February 2026 and is now on version 4.2.
            </p>

            <h2 className="mb-2.5 mt-[26px] text-[15px] uppercase tracking-[1px] text-[#1f7a6d]">
               Who it is for
            </h2>
            <div className="grid grid-cols-[repeat(auto-fit,minmax(210px,1fr))] gap-3">
               <div className="rounded-lg bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.06)]">
                  <h3 className="mb-1.5 text-base font-normal">Facility managers &amp; HR</h3>
                  <p className="m-0 text-sm text-[#3e4c59]">
                     Buy OfficeSlot. Set up floors, desks and rules, and follow office usage.
                  </p>
               </div>
               <div className="rounded-lg bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.06)]">
                  <h3 className="mb-1.5 text-base font-normal">IT</h3>
                  <p className="m-0 text-sm text-[#3e4c59]">
                     Approve OfficeSlot. Care about single sign-on, security and user management.
                  </p>
               </div>
               <div className="rounded-lg bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.06)]">
                  <h3 className="mb-1.5 text-base font-normal">Employees</h3>
                  <p className="m-0 text-sm text-[#3e4c59]">
                     Use OfficeSlot every day to book where they sit and meet.
                  </p>
               </div>
            </div>

            <h2 className="mb-2.5 mt-[26px] text-[15px] uppercase tracking-[1px] text-[#1f7a6d]">
               What it does
            </h2>
            <div className="grid grid-cols-[repeat(auto-fit,minmax(210px,1fr))] gap-3">
               <div className="rounded-lg bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.06)]">
                  <h3 className="mb-1.5 text-base font-normal">Desk booking</h3>
                  <p className="m-0 text-sm text-[#3e4c59]">
                     Interactive floor plans. Book a desk for a day, or set up recurring bookings.
                  </p>
               </div>
               <div className="rounded-lg bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.06)]">
                  <h3 className="mb-1.5 text-base font-normal">Meeting rooms</h3>
                  <p className="m-0 text-sm text-[#3e4c59]">
                     Book rooms in OfficeSlot, with Microsoft Outlook calendar sync.
                  </p>
               </div>
               <div className="rounded-lg bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.06)]">
                  <h3 className="mb-1.5 text-base font-normal">Parking</h3>
                  <p className="m-0 text-sm text-[#3e4c59]">
                     Book a parking space together with your desk, including accessible spaces.
                  </p>
               </div>
               <div className="rounded-lg bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.06)]">
                  <h3 className="mb-1.5 text-base font-normal">Team zones</h3>
                  <p className="m-0 text-sm text-[#3e4c59]">
                     Reserve neighbourhoods so teams can sit together on office days.
                  </p>
               </div>
               <div className="rounded-lg bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.06)]">
                  <h3 className="mb-1.5 text-base font-normal">QR check-in</h3>
                  <p className="m-0 text-sm text-[#3e4c59]">
                     Check in at the desk with a QR code. Unused bookings are released automatically.
                  </p>
               </div>
               <div className="rounded-lg bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.06)]">
                  <h3 className="mb-1.5 text-base font-normal">AI desk suggestions</h3>
                  <p className="m-0 text-sm text-[#3e4c59]">
                     OfficeSlot suggests a desk based on your team and habits.
                  </p>
               </div>
               <div className="rounded-lg bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.06)]">
                  <h3 className="mb-1.5 text-base font-normal">Occupancy insights</h3>
                  <p className="m-0 text-sm text-[#3e4c59]">
                     Dashboards on how desks and rooms are used, for better space planning.
                  </p>
               </div>
               <div className="rounded-lg bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.06)]">
                  <h3 className="mb-1.5 text-base font-normal">Enterprise-ready</h3>
                  <p className="m-0 text-sm text-[#3e4c59]">
                     Single sign-on, user management through your identity provider, audit log and data export.
                  </p>
               </div>
            </div>

            <h2 className="mb-2.5 mt-[26px] text-[15px] uppercase tracking-[1px] text-[#1f7a6d]">
               Customers and plans
            </h2>
            <table className="w-full overflow-hidden rounded-lg border-collapse bg-white text-sm">
               <thead>
                  <tr>
                     <th className="border-b border-[#e4e7eb] bg-[#e6f2f0] px-3 py-[9px] text-left font-semibold">
                        Segment
                     </th>
                     <th className="border-b border-[#e4e7eb] bg-[#e6f2f0] px-3 py-[9px] text-left font-semibold">
                        Size
                     </th>
                     <th className="border-b border-[#e4e7eb] bg-[#e6f2f0] px-3 py-[9px] text-left font-semibold">
                        Contract
                     </th>
                  </tr>
               </thead>
               <tbody>
                  <tr>
                     <td className="border-b border-[#e4e7eb] px-3 py-[9px]">Small business</td>
                     <td className="border-b border-[#e4e7eb] px-3 py-[9px]">Under 200 employees</td>
                     <td className="border-b border-[#e4e7eb] px-3 py-[9px]">Monthly or quarterly</td>
                  </tr>
                  <tr>
                     <td className="border-b border-[#e4e7eb] px-3 py-[9px]">Mid-market</td>
                     <td className="border-b border-[#e4e7eb] px-3 py-[9px]">200–2,000 employees</td>
                     <td className="border-b border-[#e4e7eb] px-3 py-[9px]">Annual</td>
                  </tr>
                  <tr>
                     <td className="border-b border-[#e4e7eb] px-3 py-[9px]">Enterprise</td>
                     <td className="border-b border-[#e4e7eb] px-3 py-[9px]">Over 2,000 employees</td>
                     <td className="border-b border-[#e4e7eb] px-3 py-[9px]">Annual</td>
                  </tr>
               </tbody>
            </table>
            <p className="mt-2.5">
               Priced per licensed employee. Every customer has a dedicated Customer Success Manager.
            </p>

            <h2 className="mb-2.5 mt-[26px] text-[15px] uppercase tracking-[1px] text-[#1f7a6d]">
               Platforms
            </h2>
            <ul className="mb-2.5 list-disc pl-5">
               <li className="mb-1">Web app for desktop</li>
               <li className="mb-1">Mobile web for booking and check-in on the go</li>
            </ul>

            <footer className="mt-[30px] text-xs text-[#7b8794]">
               OfficeSlot is a fictional company created for training purposes.
            </footer>
         </div>
      </div>
   );
}

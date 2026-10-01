"use client";

import QRCode from "qrcode";
import { useEffect, useState } from "react";

type Desk = {
   deskId: string;
   name: string;
   checkInToken: string;
};

type Floor = {
   floorId: string;
   name: string;
   desks: Desk[];
};

type Office = {
   officeId: string;
   name: string;
   floors: Floor[];
};

export default function QRCodesClient({ offices, baseUrl }: { offices: Office[]; baseUrl: string }) {
   const [qrCodes, setQrCodes] = useState<Map<string, string>>(new Map());

   useEffect(() => {
      async function generateQRCodes() {
         const codes = new Map<string, string>();
         for (const office of offices) {
            for (const floor of office.floors) {
               for (const desk of floor.desks) {
                  const url = `${baseUrl}/check-in/${desk.checkInToken}`;
                  const dataUrl = await QRCode.toDataURL(url, { width: 200 });
                  codes.set(desk.deskId, dataUrl);
               }
            }
         }
         setQrCodes(codes);
      }
      generateQRCodes();
   }, [offices, baseUrl]);

   const handlePrint = () => {
      window.print();
   };

   return (
      <div>
         <div className="mb-6 no-print">
            <button
               onClick={handlePrint}
               className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
            >
               Print QR Codes
            </button>
         </div>

         {offices.map((office) => (
            <div key={office.officeId} className="mb-8">
               <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">{office.name}</h2>
               {office.floors.map((floor) => (
                  <div key={floor.floorId} className="mb-6">
                     <h3 className="text-xl font-semibold mb-3 text-gray-800 dark:text-gray-200">
                        {floor.name}
                     </h3>
                     <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {floor.desks.map((desk) => (
                           <div
                              key={desk.deskId}
                              className="border border-gray-300 dark:border-gray-700 rounded-lg p-4 bg-white dark:bg-gray-800 print:break-inside-avoid print:border-2 print:border-black"
                           >
                              <h4 className="text-lg font-medium mb-2 text-gray-900 dark:text-white print:text-black">
                                 {desk.name}
                              </h4>
                              {qrCodes.get(desk.deskId) && (
                                 <img
                                    src={qrCodes.get(desk.deskId)}
                                    alt={`QR code for ${desk.name}`}
                                    className="w-48 h-48 mx-auto"
                                 />
                              )}
                              <p className="text-sm text-gray-600 dark:text-gray-400 text-center mt-2 print:text-black">
                                 Scan to check in
                              </p>
                           </div>
                        ))}
                     </div>
                  </div>
               ))}
            </div>
         ))}
         <style jsx global>{`
            @media print {
               .no-print {
                  display: none;
               }
               body {
                  background: white;
               }
            }
         `}</style>
      </div>
   );
}

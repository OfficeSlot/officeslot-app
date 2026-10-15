const GRAPH_API_BASE = "https://graph.microsoft.com/v1.0";

interface OutlookEvent {
   subject: string;
   start: { dateTime: string; timeZone: string };
   end: { dateTime: string; timeZone: string };
   location?: { displayName: string };
}

interface GraphCalendarEvent {
   id: string;
   subject: string;
   start: { dateTime: string; timeZone: string };
   end: { dateTime: string; timeZone: string };
   "@odata.etag": string;
}

async function getAccessToken(): Promise<string | null> {
   const clientId = process.env.OUTLOOK_CLIENT_ID;
   const clientSecret = process.env.OUTLOOK_CLIENT_SECRET;
   const tenantId = process.env.OUTLOOK_TENANT_ID;

   if (!clientId || !clientSecret || !tenantId) {
      console.warn("Outlook credentials not configured");
      return null;
   }

   const tokenUrl = `https://login.microsoftonline.com/${tenantId}/oauth2/v2.0/token`;
   const body = new URLSearchParams({
      client_id: clientId,
      scope: "https://graph.microsoft.com/.default",
      client_secret: clientSecret,
      grant_type: "client_credentials",
   });

   const response = await fetch(tokenUrl, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
   });

   if (!response.ok) {
      throw new Error(`Failed to get access token: ${response.statusText}`);
   }

   const data = await response.json();
   return data.access_token;
}

export async function createOutlookEvent(
   roomEmail: string,
   event: OutlookEvent
): Promise<string | null> {
   const token = await getAccessToken();
   if (!token) return null;

   const response = await fetch(
      `${GRAPH_API_BASE}/users/${roomEmail}/calendar/events`,
      {
         method: "POST",
         headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
         },
         body: JSON.stringify(event),
      }
   );

   if (!response.ok) {
      console.error(
         `Failed to create Outlook event: ${response.status} ${response.statusText}`
      );
      return null;
   }

   const data = await response.json();
   return data.id;
}

export async function updateOutlookEvent(
   roomEmail: string,
   eventId: string,
   event: Partial<OutlookEvent>
): Promise<void> {
   const token = await getAccessToken();
   if (!token) return;

   const response = await fetch(
      `${GRAPH_API_BASE}/users/${roomEmail}/calendar/events/${eventId}`,
      {
         method: "PATCH",
         headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
         },
         body: JSON.stringify(event),
      }
   );

   if (!response.ok) {
      console.error(
         `Failed to update Outlook event: ${response.status} ${response.statusText}`
      );
   }
}

export async function deleteOutlookEvent(
   roomEmail: string,
   eventId: string
): Promise<void> {
   const token = await getAccessToken();
   if (!token) return;

   const response = await fetch(
      `${GRAPH_API_BASE}/users/${roomEmail}/calendar/events/${eventId}`,
      {
         method: "DELETE",
         headers: { Authorization: `Bearer ${token}` },
      }
   );

   if (!response.ok) {
      console.error(
         `Failed to delete Outlook event: ${response.status} ${response.statusText}`
      );
   }
}

async function fetchOutlookEvents(
   roomEmail: string
): Promise<GraphCalendarEvent[]> {
   const token = await getAccessToken();
   if (!token) return [];

   const response = await fetch(
      `${GRAPH_API_BASE}/users/${roomEmail}/calendar/events`,
      {
         headers: { Authorization: `Bearer ${token}` },
      }
   );

   if (!response.ok) {
      console.error(
         `Failed to fetch Outlook events: ${response.status} ${response.statusText}`
      );
      return [];
   }

   const data = await response.json();
   return data.value || [];
}

function resolveConflict(
   _localBooking: unknown,
   _remoteEvent: GraphCalendarEvent
): void {
   throw new Error("Not implemented");
}

interface SyncRecord {
   syncId: string;
   bookingId: string;
   outlookEventId: string;
   etag: string | null;
   lastSyncedAt: Date;
}

export async function pullFromOutlook(roomId: string): Promise<void> {
   const { db } = await import("@/db/client");
   const { rooms, roomBookings } = await import("@/db/schema");
   const { eq } = await import("drizzle-orm");

   const room = await db.query.rooms.findFirst({
      where: eq(rooms.roomId, roomId),
   });

   if (!room) {
      throw new Error(`Room not found: ${roomId}`);
   }

   const roomEmail = `${room.name.toLowerCase().replace(/\s+/g, "-")}@example.com`;
   const events = await fetchOutlookEvents(roomEmail);

   const syncRecords: SyncRecord[] = [];

   const syncMap = new Map(
      syncRecords.map((s: SyncRecord) => [s.outlookEventId, s])
   );

   for (const event of events) {
      const existing = syncMap.get(event.id);

      if (existing) {
         if (existing.etag !== event["@odata.etag"]) {
            const localBooking = await db.query.roomBookings.findFirst({
               where: eq(roomBookings.bookingId, existing.bookingId),
            });

            if (localBooking) {
               resolveConflict(localBooking, event);
            }
         }
      } else {
         console.log(`New event from Outlook: ${event.id}`);
      }
   }
}

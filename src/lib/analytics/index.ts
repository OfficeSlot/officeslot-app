import { db } from "@/db/client";
import { events, type EventName } from "@/db/schema";

export async function track(
   eventName: EventName,
   data: {
      accountId: string;
      userId?: string;
      platform: "web" | "mobile_web";
      properties?: Record<string, unknown>;
   }
) {
   await db.insert(events).values({
      eventName,
      accountId: data.accountId,
      userId: data.userId,
      platform: data.platform,
      properties: data.properties || {},
   });
}

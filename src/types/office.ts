import type {
   desks,
   DeskStatus,
   floors,
   offices,
} from "@/db/schema/offices";

export type Office = typeof offices.$inferSelect;
export type Floor = typeof floors.$inferSelect;
export type Desk = typeof desks.$inferSelect;
export type { DeskStatus };

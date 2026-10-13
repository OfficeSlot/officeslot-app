CREATE TABLE "outlook_event_sync" (
   "sync_id" text PRIMARY KEY NOT NULL,
   "booking_id" text NOT NULL REFERENCES "room_bookings"("booking_id") ON DELETE CASCADE,
   "outlook_event_id" text NOT NULL,
   "etag" text,
   "last_synced_at" timestamp DEFAULT now() NOT NULL
);

CREATE INDEX "outlook_event_sync_booking_id_idx" ON "outlook_event_sync" ("booking_id");
CREATE INDEX "outlook_event_sync_outlook_event_id_idx" ON "outlook_event_sync" ("outlook_event_id");

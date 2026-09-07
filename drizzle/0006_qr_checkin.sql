ALTER TABLE "desks" ADD COLUMN "check_in_token" text NOT NULL DEFAULT gen_random_uuid()::text;
ALTER TABLE "bookings" ADD COLUMN "status" text DEFAULT 'active' NOT NULL;
ALTER TABLE "bookings" ADD COLUMN "checked_in_at" timestamp;

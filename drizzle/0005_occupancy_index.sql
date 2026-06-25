CREATE INDEX IF NOT EXISTS "bookings_desk_date_idx" ON "bookings" USING btree ("desk_id","date");

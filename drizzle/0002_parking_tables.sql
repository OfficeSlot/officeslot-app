CREATE TABLE "parking_spaces" (
	"parking_space_id" text PRIMARY KEY NOT NULL,
	"office_id" text NOT NULL,
	"label" text NOT NULL,
	"type" text DEFAULT 'standard' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);

CREATE TABLE "parking_bookings" (
	"parking_booking_id" text PRIMARY KEY NOT NULL,
	"parking_space_id" text NOT NULL,
	"user_id" text NOT NULL,
	"date" timestamp NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);

ALTER TABLE "parking_spaces" ADD CONSTRAINT "parking_spaces_office_id_offices_office_id_fk" FOREIGN KEY ("office_id") REFERENCES "offices"("office_id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "parking_bookings" ADD CONSTRAINT "parking_bookings_parking_space_id_parking_spaces_parking_space_id_fk" FOREIGN KEY ("parking_space_id") REFERENCES "parking_spaces"("parking_space_id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "parking_bookings" ADD CONSTRAINT "parking_bookings_user_id_users_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "users"("user_id") ON DELETE cascade ON UPDATE no action;

CREATE INDEX "parking_spaces_office_id_idx" ON "parking_spaces" USING btree ("office_id");
CREATE INDEX "parking_bookings_space_id_idx" ON "parking_bookings" USING btree ("parking_space_id");
CREATE INDEX "parking_bookings_user_id_idx" ON "parking_bookings" USING btree ("user_id");
CREATE INDEX "parking_bookings_date_idx" ON "parking_bookings" USING btree ("date");
CREATE UNIQUE INDEX "parking_bookings_space_date_unique" ON "parking_bookings" USING btree ("parking_space_id","date");

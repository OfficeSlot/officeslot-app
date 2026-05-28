CREATE TABLE "feature_flags" (
	"flag_id" text PRIMARY KEY NOT NULL,
	"account_id" text NOT NULL,
	"flag_name" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);

CREATE TABLE "teams" (
	"team_id" text PRIMARY KEY NOT NULL,
	"account_id" text NOT NULL,
	"name" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);

CREATE TABLE "zones" (
	"zone_id" text PRIMARY KEY NOT NULL,
	"floor_id" text NOT NULL,
	"team_id" text,
	"name" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);

ALTER TABLE "feature_flags" ADD CONSTRAINT "feature_flags_account_id_accounts_account_id_fk" FOREIGN KEY ("account_id") REFERENCES "accounts"("account_id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "teams" ADD CONSTRAINT "teams_account_id_accounts_account_id_fk" FOREIGN KEY ("account_id") REFERENCES "accounts"("account_id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "zones" ADD CONSTRAINT "zones_floor_id_floors_floor_id_fk" FOREIGN KEY ("floor_id") REFERENCES "floors"("floor_id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "zones" ADD CONSTRAINT "zones_team_id_teams_team_id_fk" FOREIGN KEY ("team_id") REFERENCES "teams"("team_id") ON DELETE set null ON UPDATE no action;

ALTER TABLE "users" ADD COLUMN "team_id" text;
ALTER TABLE "users" ADD CONSTRAINT "users_team_id_teams_team_id_fk" FOREIGN KEY ("team_id") REFERENCES "teams"("team_id") ON DELETE set null ON UPDATE no action;

ALTER TABLE "desks" ADD COLUMN "zone_id" text;
ALTER TABLE "desks" ADD CONSTRAINT "desks_zone_id_zones_zone_id_fk" FOREIGN KEY ("zone_id") REFERENCES "zones"("zone_id") ON DELETE set null ON UPDATE no action;

CREATE INDEX "feature_flags_account_id_idx" ON "feature_flags" USING btree ("account_id");
CREATE INDEX "feature_flags_flag_name_idx" ON "feature_flags" USING btree ("flag_name");
CREATE INDEX "teams_account_id_idx" ON "teams" USING btree ("account_id");
CREATE INDEX "zones_floor_id_idx" ON "zones" USING btree ("floor_id");
CREATE INDEX "zones_team_id_idx" ON "zones" USING btree ("team_id");
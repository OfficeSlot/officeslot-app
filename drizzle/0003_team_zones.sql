CREATE TABLE "feature_flags" (
	"flag_id" text PRIMARY KEY NOT NULL,
	"account_id" text NOT NULL,
	"flag_name" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);

ALTER TABLE "feature_flags" ADD CONSTRAINT "feature_flags_account_id_accounts_account_id_fk" FOREIGN KEY ("account_id") REFERENCES "accounts"("account_id") ON DELETE cascade ON UPDATE no action;

CREATE INDEX "feature_flags_account_id_idx" ON "feature_flags" USING btree ("account_id");
CREATE INDEX "feature_flags_flag_name_idx" ON "feature_flags" USING btree ("flag_name");

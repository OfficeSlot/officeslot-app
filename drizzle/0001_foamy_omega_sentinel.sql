ALTER TABLE "accounts" ADD COLUMN "sso_idp_entity_id" text;--> statement-breakpoint
ALTER TABLE "accounts" ADD COLUMN "sso_url" text;--> statement-breakpoint
ALTER TABLE "accounts" ADD COLUMN "sso_certificate" text;--> statement-breakpoint
ALTER TABLE "accounts" ADD COLUMN "sso_enforced" integer DEFAULT false NOT NULL;
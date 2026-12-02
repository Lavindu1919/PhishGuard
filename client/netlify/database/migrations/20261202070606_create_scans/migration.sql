CREATE TABLE "scans" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"user_id" text NOT NULL,
	"url" text NOT NULL,
	"domain" text NOT NULL,
	"risk_score" integer NOT NULL,
	"risk_level" text NOT NULL,
	"status" text DEFAULT 'COMPLETED' NOT NULL,
	"indicators" jsonb NOT NULL,
	"reputation" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "scans_user_created_idx" ON "scans" ("user_id","created_at" DESC NULLS LAST);
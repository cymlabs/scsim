CREATE TABLE IF NOT EXISTS "jobs" (
	"id" serial PRIMARY KEY NOT NULL,
	"source" text NOT NULL,
	"query" text NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"progress" integer DEFAULT 0,
	"total" integer DEFAULT 0,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	"target_username" text,
	"platform" text,
	"target_name" text,
	"target_photo_url" text,
	"simulation_state" text DEFAULT 'LOCATING',
	"log_id" text,
	"director_notes" text,
	"seed" text
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "logs" (
	"id" serial PRIMARY KEY NOT NULL,
	"job_id" integer REFERENCES "jobs"("id"),
	"message" text NOT NULL,
	"level" text DEFAULT 'info' NOT NULL,
	"timestamp" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "artifacts" (
	"id" serial PRIMARY KEY NOT NULL,
	"job_id" integer REFERENCES "jobs"("id"),
	"url" text NOT NULL,
	"source_url" text,
	"metadata" jsonb,
	"hash" text,
	"created_at" timestamp DEFAULT now()
);

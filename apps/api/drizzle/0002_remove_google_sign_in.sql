DELETE FROM "app_user";--> statement-breakpoint
ALTER TABLE "sign_in_nonce" DISABLE ROW LEVEL SECURITY;--> statement-breakpoint
DROP TABLE "sign_in_nonce" CASCADE;--> statement-breakpoint
ALTER TABLE "app_user" DROP CONSTRAINT "app_user_google_sub_key";--> statement-breakpoint
ALTER TABLE "app_user" DROP COLUMN "google_sub";
ALTER TABLE "app_user" ALTER COLUMN "email" SET DATA TYPE varchar(254);--> statement-breakpoint
ALTER TABLE "app_user" ALTER COLUMN "email" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "app_user" ADD COLUMN "password_hash" varchar(255) NOT NULL;--> statement-breakpoint
ALTER TABLE "app_user" ADD CONSTRAINT "app_user_email_key" UNIQUE("email");
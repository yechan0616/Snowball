CREATE TABLE "holding" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"user_id" uuid NOT NULL,
	"market" varchar(2) NOT NULL,
	"symbol" varchar(16) NOT NULL,
	"avg_price" numeric(20, 4) NOT NULL,
	"quantity" numeric(20, 6) NOT NULL,
	"memo" varchar(40),
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "holding_user_market_symbol_key" UNIQUE("user_id","market","symbol"),
	CONSTRAINT "holding_positive_check" CHECK ("holding"."avg_price" > 0 and "holding"."quantity" > 0)
);
--> statement-breakpoint
ALTER TABLE "holding" ADD CONSTRAINT "holding_user_id_app_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."app_user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "holding" ADD CONSTRAINT "holding_instrument_fk" FOREIGN KEY ("market","symbol") REFERENCES "public"."instrument"("market","symbol") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "holding_user_created_idx" ON "holding" USING btree ("user_id","created_at");
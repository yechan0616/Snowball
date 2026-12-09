CREATE TABLE "instrument" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"market" varchar(2) NOT NULL,
	"symbol" varchar(16) NOT NULL,
	"exchange" varchar(10) NOT NULL,
	"name" varchar(100) NOT NULL,
	"name_en" varchar(200),
	"listed" boolean DEFAULT true NOT NULL,
	"synced_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "instrument_market_symbol_key" UNIQUE("market","symbol"),
	CONSTRAINT "instrument_market_check" CHECK ("instrument"."market" in ('KR', 'US')),
	CONSTRAINT "instrument_exchange_check" CHECK ("instrument"."exchange" in ('KOSPI', 'KOSDAQ', 'NASDAQ', 'NYSE', 'AMEX'))
);
--> statement-breakpoint
CREATE INDEX "instrument_market_listed_idx" ON "instrument" USING btree ("market","listed");--> statement-breakpoint
CREATE INDEX "instrument_symbol_pattern_idx" ON "instrument" USING btree ("symbol" text_pattern_ops);
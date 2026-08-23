CREATE TABLE "assets" (
	"asset_id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"name" varchar(150) NOT NULL,
	"asset_type" varchar(40) NOT NULL,
	"description" text,
	"currency_code" char(3) NOT NULL,
	"acquisition_date" date,
	"acquisition_value" numeric(19, 4),
	"status" varchar(30) DEFAULT 'ACTIVE' NOT NULL,
	"sold_at" timestamp with time zone,
	"disposed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "chk_assets_type" CHECK ("assets"."asset_type" in ('CASH', 'INVESTMENT', 'REAL_ESTATE', 'VEHICLE', 'BUSINESS', 'OTHER')),
	CONSTRAINT "chk_assets_currency" CHECK ("assets"."currency_code" ~ '^[A-Z]{3}$'),
	CONSTRAINT "chk_assets_acquisition_value" CHECK ("assets"."acquisition_value" is null or "assets"."acquisition_value" >= 0),
	CONSTRAINT "chk_assets_status" CHECK ("assets"."status" in ('ACTIVE', 'SOLD', 'DISPOSED')),
	CONSTRAINT "chk_assets_sold_at" CHECK ("assets"."status" <> 'SOLD' or "assets"."sold_at" is not null),
	CONSTRAINT "chk_assets_disposed_at" CHECK ("assets"."status" <> 'DISPOSED' or "assets"."disposed_at" is not null)
);
--> statement-breakpoint
CREATE TABLE "asset_valuations" (
	"valuation_id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"asset_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"valuation_date" date NOT NULL,
	"value" numeric(19, 4) NOT NULL,
	"currency_code" char(3) NOT NULL,
	"source" varchar(50) DEFAULT 'MANUAL' NOT NULL,
	"notes" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "chk_asset_valuations_value" CHECK ("asset_valuations"."value" >= 0),
	CONSTRAINT "chk_asset_valuations_currency" CHECK ("asset_valuations"."currency_code" ~ '^[A-Z]{3}$'),
	CONSTRAINT "chk_asset_valuations_source" CHECK ("asset_valuations"."source" in ('MANUAL', 'PURCHASE', 'MARKET', 'ESTIMATE', 'IMPORT'))
);
--> statement-breakpoint
CREATE TABLE "liabilities" (
	"liability_id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"name" varchar(150) NOT NULL,
	"liability_type" varchar(40) NOT NULL,
	"description" text,
	"original_amount" numeric(19, 4),
	"currency_code" char(3) NOT NULL,
	"contracted_on" date,
	"estimated_payoff_date" date,
	"status" varchar(30) DEFAULT 'ACTIVE' NOT NULL,
	"paid_at" timestamp with time zone,
	"cancelled_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "chk_liabilities_type" CHECK ("liabilities"."liability_type" in ('MORTGAGE', 'AUTO_LOAN', 'PERSONAL_LOAN', 'BUSINESS_LOAN', 'FAMILY_LOAN', 'OTHER')),
	CONSTRAINT "chk_liabilities_original_amount" CHECK ("liabilities"."original_amount" is null or "liabilities"."original_amount" >= 0),
	CONSTRAINT "chk_liabilities_currency" CHECK ("liabilities"."currency_code" ~ '^[A-Z]{3}$'),
	CONSTRAINT "chk_liabilities_status" CHECK ("liabilities"."status" in ('ACTIVE', 'PAID', 'CANCELLED')),
	CONSTRAINT "chk_liabilities_paid_at" CHECK ("liabilities"."status" <> 'PAID' or "liabilities"."paid_at" is not null),
	CONSTRAINT "chk_liabilities_cancelled_at" CHECK ("liabilities"."status" <> 'CANCELLED' or "liabilities"."cancelled_at" is not null)
);
--> statement-breakpoint
CREATE TABLE "liability_balance_history" (
	"liability_balance_id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"liability_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"balance_date" date NOT NULL,
	"outstanding_balance" numeric(19, 4) NOT NULL,
	"currency_code" char(3) NOT NULL,
	"source" varchar(50) DEFAULT 'MANUAL' NOT NULL,
	"transaction_id" uuid,
	"notes" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "chk_liability_balance_history_balance" CHECK ("liability_balance_history"."outstanding_balance" >= 0),
	CONSTRAINT "chk_liability_balance_history_currency" CHECK ("liability_balance_history"."currency_code" ~ '^[A-Z]{3}$'),
	CONSTRAINT "chk_liability_balance_history_source" CHECK ("liability_balance_history"."source" in ('MANUAL', 'PAYMENT', 'IMPORT', 'ADJUSTMENT'))
);
--> statement-breakpoint
CREATE TABLE "asset_liabilities" (
	"asset_id" uuid NOT NULL,
	"liability_id" uuid NOT NULL,
	"relationship_type" varchar(30) DEFAULT 'FINANCES' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "asset_liabilities_asset_id_liability_id_pk" PRIMARY KEY("asset_id","liability_id"),
	CONSTRAINT "chk_asset_liabilities_relationship" CHECK ("asset_liabilities"."relationship_type" in ('FINANCES', 'SECURED_BY', 'RELATED'))
);
--> statement-breakpoint
ALTER TABLE "assets" ADD CONSTRAINT "assets_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "asset_valuations" ADD CONSTRAINT "asset_valuations_asset_id_assets_asset_id_fk" FOREIGN KEY ("asset_id") REFERENCES "public"."assets"("asset_id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "asset_valuations" ADD CONSTRAINT "asset_valuations_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "liabilities" ADD CONSTRAINT "liabilities_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "liability_balance_history" ADD CONSTRAINT "liability_balance_history_liability_id_liabilities_liability_id_fk" FOREIGN KEY ("liability_id") REFERENCES "public"."liabilities"("liability_id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "liability_balance_history" ADD CONSTRAINT "liability_balance_history_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "liability_balance_history" ADD CONSTRAINT "liability_balance_history_transaction_id_financial_transactions_transaction_id_fk" FOREIGN KEY ("transaction_id") REFERENCES "public"."financial_transactions"("transaction_id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "asset_liabilities" ADD CONSTRAINT "asset_liabilities_asset_id_assets_asset_id_fk" FOREIGN KEY ("asset_id") REFERENCES "public"."assets"("asset_id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "asset_liabilities" ADD CONSTRAINT "asset_liabilities_liability_id_liabilities_liability_id_fk" FOREIGN KEY ("liability_id") REFERENCES "public"."liabilities"("liability_id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "idx_assets_user_status" ON "assets" USING btree ("user_id","status");--> statement-breakpoint
CREATE INDEX "idx_assets_user_type" ON "assets" USING btree ("user_id","asset_type");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_asset_valuations_asset_date_source" ON "asset_valuations" USING btree ("asset_id","valuation_date","source");--> statement-breakpoint
CREATE INDEX "idx_asset_valuations_asset_date" ON "asset_valuations" USING btree ("asset_id","valuation_date");--> statement-breakpoint
CREATE INDEX "idx_liabilities_user_status" ON "liabilities" USING btree ("user_id","status");--> statement-breakpoint
CREATE INDEX "idx_liabilities_user_type" ON "liabilities" USING btree ("user_id","liability_type");--> statement-breakpoint
CREATE INDEX "idx_liability_balance_history_liability_date" ON "liability_balance_history" USING btree ("liability_id","balance_date");--> statement-breakpoint
CREATE INDEX "idx_liability_balance_history_transaction" ON "liability_balance_history" USING btree ("transaction_id");
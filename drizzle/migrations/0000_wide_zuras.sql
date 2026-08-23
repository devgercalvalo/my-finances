CREATE TABLE "user_financial_profiles" (
	"user_id" uuid PRIMARY KEY NOT NULL,
	"display_name" varchar(150),
	"base_currency" char(3) DEFAULT 'MXN' NOT NULL,
	"locale" varchar(20) DEFAULT 'es-MX' NOT NULL,
	"time_zone" varchar(100) DEFAULT 'America/Mexico_City' NOT NULL,
	"status" varchar(30) DEFAULT 'ACTIVE' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "chk_user_financial_profiles_status" CHECK ("user_financial_profiles"."status" in ('ACTIVE', 'INACTIVE'))
);
--> statement-breakpoint
CREATE TABLE "financial_accounts" (
	"account_id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"name" varchar(150) NOT NULL,
	"account_type" varchar(40) NOT NULL,
	"currency_code" char(3) NOT NULL,
	"institution_name" varchar(150),
	"description" text,
	"status" varchar(30) DEFAULT 'ACTIVE' NOT NULL,
	"opened_on" date,
	"archived_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "chk_financial_accounts_type" CHECK ("financial_accounts"."account_type" in (
        'BANK_ACCOUNT', 'CASH', 'DIGITAL_WALLET', 'CREDIT_CARD',
        'INVESTMENT_ACCOUNT', 'LOAN_ACCOUNT', 'SAVINGS_ACCOUNT'
      )),
	CONSTRAINT "chk_financial_accounts_status" CHECK ("financial_accounts"."status" in ('ACTIVE', 'INACTIVE', 'ARCHIVED')),
	CONSTRAINT "chk_financial_accounts_currency" CHECK ("financial_accounts"."currency_code" ~ '^[A-Z]{3}$'),
	CONSTRAINT "chk_financial_accounts_archived" CHECK ("financial_accounts"."status" <> 'ARCHIVED' or "financial_accounts"."archived_at" is not null)
);
--> statement-breakpoint
CREATE TABLE "financial_categories" (
	"category_id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"parent_category_id" uuid,
	"name" varchar(120) NOT NULL,
	"category_type" varchar(20) NOT NULL,
	"description" text,
	"icon" varchar(100),
	"color" varchar(20),
	"display_order" integer DEFAULT 0 NOT NULL,
	"status" varchar(30) DEFAULT 'ACTIVE' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "chk_financial_categories_type" CHECK ("financial_categories"."category_type" in ('INCOME', 'EXPENSE')),
	CONSTRAINT "chk_financial_categories_status" CHECK ("financial_categories"."status" in ('ACTIVE', 'INACTIVE')),
	CONSTRAINT "chk_financial_categories_not_self_parent" CHECK ("financial_categories"."category_id" <> "financial_categories"."parent_category_id")
);
--> statement-breakpoint
CREATE TABLE "financial_transactions" (
	"transaction_id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"category_id" uuid,
	"transaction_type" varchar(40) NOT NULL,
	"description" varchar(255) NOT NULL,
	"notes" text,
	"operation_date" date NOT NULL,
	"status" varchar(30) DEFAULT 'PENDING' NOT NULL,
	"reversed_transaction_id" uuid,
	"confirmed_at" timestamp with time zone,
	"reversed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "chk_financial_transactions_type" CHECK ("financial_transactions"."transaction_type" in (
        'INCOME', 'EXPENSE', 'TRANSFER', 'CREDIT_CARD_PAYMENT',
        'ADJUSTMENT', 'REVERSAL'
      )),
	CONSTRAINT "chk_financial_transactions_status" CHECK ("financial_transactions"."status" in ('PENDING', 'CONFIRMED', 'REVERSED', 'CANCELLED')),
	CONSTRAINT "chk_financial_transactions_confirmed_at" CHECK ("financial_transactions"."status" <> 'CONFIRMED' or "financial_transactions"."confirmed_at" is not null),
	CONSTRAINT "chk_financial_transactions_reversed_at" CHECK ("financial_transactions"."status" <> 'REVERSED' or "financial_transactions"."reversed_at" is not null),
	CONSTRAINT "chk_financial_transactions_reversal_reference" CHECK ("financial_transactions"."transaction_type" <> 'REVERSAL' or "financial_transactions"."reversed_transaction_id" is not null),
	CONSTRAINT "chk_financial_transactions_not_self_reversal" CHECK ("financial_transactions"."transaction_id" <> "financial_transactions"."reversed_transaction_id")
);
--> statement-breakpoint
CREATE TABLE "financial_movements" (
	"movement_id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"transaction_id" uuid NOT NULL,
	"account_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"amount" numeric(19, 4) NOT NULL,
	"currency_code" char(3) NOT NULL,
	"status" varchar(30) DEFAULT 'PENDING' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "chk_financial_movements_amount" CHECK ("financial_movements"."amount" <> 0),
	CONSTRAINT "chk_financial_movements_currency" CHECK ("financial_movements"."currency_code" ~ '^[A-Z]{3}$'),
	CONSTRAINT "chk_financial_movements_status" CHECK ("financial_movements"."status" in ('PENDING', 'CONFIRMED', 'REVERSED'))
);
--> statement-breakpoint
ALTER TABLE "user_financial_profiles" ADD CONSTRAINT "user_financial_profiles_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "financial_accounts" ADD CONSTRAINT "financial_accounts_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "financial_categories" ADD CONSTRAINT "financial_categories_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "financial_categories" ADD CONSTRAINT "financial_categories_parent_category_id_financial_categories_category_id_fk" FOREIGN KEY ("parent_category_id") REFERENCES "public"."financial_categories"("category_id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "financial_transactions" ADD CONSTRAINT "financial_transactions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "financial_transactions" ADD CONSTRAINT "financial_transactions_category_id_financial_categories_category_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."financial_categories"("category_id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "financial_transactions" ADD CONSTRAINT "financial_transactions_reversed_transaction_id_financial_transactions_transaction_id_fk" FOREIGN KEY ("reversed_transaction_id") REFERENCES "public"."financial_transactions"("transaction_id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "financial_movements" ADD CONSTRAINT "financial_movements_transaction_id_financial_transactions_transaction_id_fk" FOREIGN KEY ("transaction_id") REFERENCES "public"."financial_transactions"("transaction_id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "financial_movements" ADD CONSTRAINT "financial_movements_account_id_financial_accounts_account_id_fk" FOREIGN KEY ("account_id") REFERENCES "public"."financial_accounts"("account_id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "financial_movements" ADD CONSTRAINT "financial_movements_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "idx_financial_accounts_user" ON "financial_accounts" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "idx_financial_accounts_user_status" ON "financial_accounts" USING btree ("user_id","status");--> statement-breakpoint
CREATE INDEX "idx_financial_accounts_user_type" ON "financial_accounts" USING btree ("user_id","account_type");--> statement-breakpoint
CREATE INDEX "idx_financial_categories_user" ON "financial_categories" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "idx_financial_categories_parent" ON "financial_categories" USING btree ("parent_category_id");--> statement-breakpoint
CREATE INDEX "idx_financial_categories_user_type_status" ON "financial_categories" USING btree ("user_id","category_type","status");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_financial_categories_root_name" ON "financial_categories" USING btree ("user_id","category_type",lower("name")) WHERE "financial_categories"."parent_category_id" is null;--> statement-breakpoint
CREATE UNIQUE INDEX "uq_financial_categories_child_name" ON "financial_categories" USING btree ("user_id","parent_category_id","category_type",lower("name")) WHERE "financial_categories"."parent_category_id" is not null;--> statement-breakpoint
CREATE INDEX "idx_financial_transactions_user_date" ON "financial_transactions" USING btree ("user_id","operation_date");--> statement-breakpoint
CREATE INDEX "idx_financial_transactions_user_status" ON "financial_transactions" USING btree ("user_id","status");--> statement-breakpoint
CREATE INDEX "idx_financial_transactions_user_type" ON "financial_transactions" USING btree ("user_id","transaction_type");--> statement-breakpoint
CREATE INDEX "idx_financial_transactions_category" ON "financial_transactions" USING btree ("category_id");--> statement-breakpoint
CREATE INDEX "idx_financial_transactions_reversed_transaction" ON "financial_transactions" USING btree ("reversed_transaction_id");--> statement-breakpoint
CREATE INDEX "idx_financial_movements_transaction" ON "financial_movements" USING btree ("transaction_id");--> statement-breakpoint
CREATE INDEX "idx_financial_movements_account" ON "financial_movements" USING btree ("account_id");--> statement-breakpoint
CREATE INDEX "idx_financial_movements_user_account" ON "financial_movements" USING btree ("user_id","account_id");--> statement-breakpoint
CREATE INDEX "idx_financial_movements_account_status" ON "financial_movements" USING btree ("account_id","status");
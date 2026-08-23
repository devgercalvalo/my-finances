CREATE TABLE "budgets" (
	"budget_id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"name" varchar(150) NOT NULL,
	"period_type" varchar(30) DEFAULT 'MONTHLY' NOT NULL,
	"period_start" date NOT NULL,
	"period_end" date NOT NULL,
	"amount" numeric(19, 4) NOT NULL,
	"currency_code" char(3) NOT NULL,
	"warning_percentage" numeric(5, 2) DEFAULT '80.00' NOT NULL,
	"status" varchar(30) DEFAULT 'ACTIVE' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "chk_budgets_period_type" CHECK ("budgets"."period_type" in ('MONTHLY')),
	CONSTRAINT "chk_budgets_dates" CHECK ("budgets"."period_end" >= "budgets"."period_start"),
	CONSTRAINT "chk_budgets_amount" CHECK ("budgets"."amount" > 0),
	CONSTRAINT "chk_budgets_currency" CHECK ("budgets"."currency_code" ~ '^[A-Z]{3}$'),
	CONSTRAINT "chk_budgets_warning_percentage" CHECK ("budgets"."warning_percentage" > 0 and "budgets"."warning_percentage" <= 100),
	CONSTRAINT "chk_budgets_status" CHECK ("budgets"."status" in ('ACTIVE', 'INACTIVE', 'COMPLETED'))
);
--> statement-breakpoint
CREATE TABLE "budget_categories" (
	"budget_id" uuid NOT NULL,
	"category_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "budget_categories_budget_id_category_id_pk" PRIMARY KEY("budget_id","category_id")
);
--> statement-breakpoint
ALTER TABLE "budgets" ADD CONSTRAINT "budgets_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "budget_categories" ADD CONSTRAINT "budget_categories_budget_id_budgets_budget_id_fk" FOREIGN KEY ("budget_id") REFERENCES "public"."budgets"("budget_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "budget_categories" ADD CONSTRAINT "budget_categories_category_id_financial_categories_category_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."financial_categories"("category_id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "idx_budgets_user_period" ON "budgets" USING btree ("user_id","period_start","period_end");--> statement-breakpoint
CREATE INDEX "idx_budgets_user_status" ON "budgets" USING btree ("user_id","status");
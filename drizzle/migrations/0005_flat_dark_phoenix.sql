CREATE TABLE "push_subscriptions" (
	"subscription_id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"endpoint" text NOT NULL,
	"p256dh" text NOT NULL,
	"auth" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "push_subscriptions_endpoint_unique" UNIQUE("endpoint")
);
--> statement-breakpoint
CREATE TABLE "reminder_deliveries" (
	"delivery_id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"account_id" uuid NOT NULL,
	"reminder_type" varchar(40) NOT NULL,
	"reminder_date" date NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "uq_reminder_deliveries_once" UNIQUE("account_id","reminder_type","reminder_date"),
	CONSTRAINT "chk_reminder_deliveries_type" CHECK ("reminder_deliveries"."reminder_type" in ('STATEMENT_DAY', 'PAYMENT_DUE_SOON'))
);
--> statement-breakpoint
ALTER TABLE "financial_accounts" ADD COLUMN "statement_day" smallint;--> statement-breakpoint
ALTER TABLE "financial_accounts" ADD COLUMN "payment_due_day" smallint;--> statement-breakpoint
ALTER TABLE "push_subscriptions" ADD CONSTRAINT "push_subscriptions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reminder_deliveries" ADD CONSTRAINT "reminder_deliveries_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reminder_deliveries" ADD CONSTRAINT "reminder_deliveries_account_id_financial_accounts_account_id_fk" FOREIGN KEY ("account_id") REFERENCES "public"."financial_accounts"("account_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "idx_push_subscriptions_user" ON "push_subscriptions" USING btree ("user_id");--> statement-breakpoint
ALTER TABLE "financial_accounts" ADD CONSTRAINT "chk_financial_accounts_card_days" CHECK (("financial_accounts"."statement_day" is null and "financial_accounts"."payment_due_day" is null)
        or ("financial_accounts"."account_type" = 'CREDIT_CARD'
          and "financial_accounts"."statement_day" between 1 and 31
          and "financial_accounts"."payment_due_day" between 1 and 31));
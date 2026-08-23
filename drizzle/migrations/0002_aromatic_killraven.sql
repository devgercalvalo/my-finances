CREATE TABLE "financial_goals" (
	"goal_id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"name" varchar(150) NOT NULL,
	"description" text,
	"goal_type" varchar(40) DEFAULT 'GENERAL' NOT NULL,
	"target_amount" numeric(19, 4) NOT NULL,
	"currency_code" char(3) NOT NULL,
	"target_date" date NOT NULL,
	"priority" varchar(20) DEFAULT 'MEDIUM' NOT NULL,
	"status" varchar(30) DEFAULT 'ACTIVE' NOT NULL,
	"completed_at" timestamp with time zone,
	"cancelled_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "chk_financial_goals_type" CHECK ("financial_goals"."goal_type" in (
        'GENERAL', 'SAVINGS', 'PURCHASE', 'TRAVEL',
        'EDUCATION', 'EMERGENCY_FUND', 'RETIREMENT'
      )),
	CONSTRAINT "chk_financial_goals_amount" CHECK ("financial_goals"."target_amount" > 0),
	CONSTRAINT "chk_financial_goals_currency" CHECK ("financial_goals"."currency_code" ~ '^[A-Z]{3}$'),
	CONSTRAINT "chk_financial_goals_priority" CHECK ("financial_goals"."priority" in ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL')),
	CONSTRAINT "chk_financial_goals_status" CHECK ("financial_goals"."status" in ('ACTIVE', 'PAUSED', 'COMPLETED', 'CANCELLED')),
	CONSTRAINT "chk_financial_goals_completed_at" CHECK ("financial_goals"."status" <> 'COMPLETED' or "financial_goals"."completed_at" is not null),
	CONSTRAINT "chk_financial_goals_cancelled_at" CHECK ("financial_goals"."status" <> 'CANCELLED' or "financial_goals"."cancelled_at" is not null)
);
--> statement-breakpoint
CREATE TABLE "goal_contributions" (
	"contribution_id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"goal_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"transaction_id" uuid NOT NULL,
	"amount" numeric(19, 4) NOT NULL,
	"currency_code" char(3) NOT NULL,
	"contribution_date" date NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "chk_goal_contributions_amount" CHECK ("goal_contributions"."amount" > 0),
	CONSTRAINT "chk_goal_contributions_currency" CHECK ("goal_contributions"."currency_code" ~ '^[A-Z]{3}$')
);
--> statement-breakpoint
ALTER TABLE "financial_goals" ADD CONSTRAINT "financial_goals_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "goal_contributions" ADD CONSTRAINT "goal_contributions_goal_id_financial_goals_goal_id_fk" FOREIGN KEY ("goal_id") REFERENCES "public"."financial_goals"("goal_id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "goal_contributions" ADD CONSTRAINT "goal_contributions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "goal_contributions" ADD CONSTRAINT "goal_contributions_transaction_id_financial_transactions_transaction_id_fk" FOREIGN KEY ("transaction_id") REFERENCES "public"."financial_transactions"("transaction_id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "idx_financial_goals_user_status" ON "financial_goals" USING btree ("user_id","status");--> statement-breakpoint
CREATE INDEX "idx_financial_goals_user_target_date" ON "financial_goals" USING btree ("user_id","target_date");--> statement-breakpoint
CREATE INDEX "idx_goal_contributions_goal" ON "goal_contributions" USING btree ("goal_id");--> statement-breakpoint
CREATE INDEX "idx_goal_contributions_transaction" ON "goal_contributions" USING btree ("transaction_id");
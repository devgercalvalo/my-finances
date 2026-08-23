CREATE TABLE "categorization_rules" (
	"rule_id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"match_text" varchar(255) NOT NULL,
	"category_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "categorization_rules" ADD CONSTRAINT "categorization_rules_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "categorization_rules" ADD CONSTRAINT "categorization_rules_category_id_financial_categories_category_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."financial_categories"("category_id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "idx_categorization_rules_user" ON "categorization_rules" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "idx_categorization_rules_category" ON "categorization_rules" USING btree ("category_id");
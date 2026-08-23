import { index, pgTable, timestamp, uuid, varchar } from "drizzle-orm/pg-core";
import { authUsers } from "../auth-users-ref";
import { financialCategories } from "../money/categories";

/**
 * categorization_rules
 *
 * Regla simple de categorización automática (docs/03-features/
 * categorization-rules.md): si `match_text` aparece dentro de la
 * descripción de un movimiento (sin distinguir mayúsculas/minúsculas),
 * se asigna `category_id`. El tipo (INCOME/EXPENSE) de la regla es el de
 * su categoría — no se duplica aquí (RN-CAT-RULE-001).
 */
export const categorizationRules = pgTable(
  "categorization_rules",
  {
    ruleId: uuid("rule_id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => authUsers.id, { onDelete: "restrict" }),
    matchText: varchar("match_text", { length: 255 }).notNull(),
    categoryId: uuid("category_id")
      .notNull()
      .references(() => financialCategories.categoryId, { onDelete: "restrict" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("idx_categorization_rules_user").on(table.userId),
    index("idx_categorization_rules_category").on(table.categoryId),
  ],
);

export type CategorizationRule = typeof categorizationRules.$inferSelect;
export type NewCategorizationRule = typeof categorizationRules.$inferInsert;

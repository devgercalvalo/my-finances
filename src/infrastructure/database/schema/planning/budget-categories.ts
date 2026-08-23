import { pgTable, primaryKey, timestamp, uuid } from "drizzle-orm/pg-core";
import { financialCategories } from "../money/categories";
import { budgets } from "./budgets";

/**
 * budget_categories
 *
 * Relación N:M entre presupuestos y categorías de gasto
 * (docs/02-architecture/database.md, sección 23). El MVP normalmente usa
 * una sola categoría por presupuesto, pero el modelo admite varias desde
 * el inicio.
 */
export const budgetCategories = pgTable(
  "budget_categories",
  {
    budgetId: uuid("budget_id")
      .notNull()
      .references(() => budgets.budgetId, { onDelete: "cascade" }),
    categoryId: uuid("category_id")
      .notNull()
      .references(() => financialCategories.categoryId, { onDelete: "restrict" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [primaryKey({ columns: [table.budgetId, table.categoryId] })],
);

export type BudgetCategory = typeof budgetCategories.$inferSelect;
export type NewBudgetCategory = typeof budgetCategories.$inferInsert;

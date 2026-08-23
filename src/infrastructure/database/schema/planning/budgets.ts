import { sql } from "drizzle-orm";
import {
  char,
  check,
  date,
  index,
  numeric,
  pgTable,
  timestamp,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
import { authUsers } from "../auth-users-ref";

/**
 * budgets
 *
 * Límite planeado de gasto para un periodo (docs/02-architecture/database.md,
 * sección 22, y docs/01-domain/budgets.md). El consumo nunca se almacena
 * aquí: siempre se calcula desde `financial_transactions` (RN-BUD-005).
 */
export const budgets = pgTable(
  "budgets",
  {
    budgetId: uuid("budget_id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => authUsers.id, { onDelete: "restrict" }),
    name: varchar("name", { length: 150 }).notNull(),
    periodType: varchar("period_type", { length: 30 }).notNull().default("MONTHLY"),
    periodStart: date("period_start").notNull(),
    periodEnd: date("period_end").notNull(),
    amount: numeric("amount", { precision: 19, scale: 4 }).notNull(),
    currencyCode: char("currency_code", { length: 3 }).notNull(),
    warningPercentage: numeric("warning_percentage", { precision: 5, scale: 2 })
      .notNull()
      .default("80.00"),
    status: varchar("status", { length: 30 }).notNull().default("ACTIVE"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("idx_budgets_user_period").on(table.userId, table.periodStart, table.periodEnd),
    index("idx_budgets_user_status").on(table.userId, table.status),
    check("chk_budgets_period_type", sql`${table.periodType} in ('MONTHLY')`),
    check("chk_budgets_dates", sql`${table.periodEnd} >= ${table.periodStart}`),
    check("chk_budgets_amount", sql`${table.amount} > 0`),
    check("chk_budgets_currency", sql`${table.currencyCode} ~ '^[A-Z]{3}$'`),
    check(
      "chk_budgets_warning_percentage",
      sql`${table.warningPercentage} > 0 and ${table.warningPercentage} <= 100`,
    ),
    check(
      "chk_budgets_status",
      sql`${table.status} in ('ACTIVE', 'INACTIVE', 'COMPLETED')`,
    ),
  ],
);

export type Budget = typeof budgets.$inferSelect;
export type NewBudget = typeof budgets.$inferInsert;

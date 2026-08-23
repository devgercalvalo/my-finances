import { sql } from "drizzle-orm";
import {
  char,
  check,
  date,
  index,
  numeric,
  pgTable,
  text,
  timestamp,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
import { authUsers } from "../auth-users-ref";

/**
 * financial_goals
 *
 * Objetivos financieros (docs/02-architecture/database.md, sección 25, y
 * docs/01-domain/goals.md). El acumulado nunca se guarda aquí: se deriva
 * siempre de `goal_contributions` (RN-GOL-004).
 */
export const financialGoals = pgTable(
  "financial_goals",
  {
    goalId: uuid("goal_id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => authUsers.id, { onDelete: "restrict" }),
    name: varchar("name", { length: 150 }).notNull(),
    description: text("description"),
    goalType: varchar("goal_type", { length: 40 }).notNull().default("GENERAL"),
    targetAmount: numeric("target_amount", { precision: 19, scale: 4 }).notNull(),
    currencyCode: char("currency_code", { length: 3 }).notNull(),
    targetDate: date("target_date").notNull(),
    priority: varchar("priority", { length: 20 }).notNull().default("MEDIUM"),
    status: varchar("status", { length: 30 }).notNull().default("ACTIVE"),
    completedAt: timestamp("completed_at", { withTimezone: true }),
    cancelledAt: timestamp("cancelled_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("idx_financial_goals_user_status").on(table.userId, table.status),
    index("idx_financial_goals_user_target_date").on(table.userId, table.targetDate),
    check(
      "chk_financial_goals_type",
      sql`${table.goalType} in (
        'GENERAL', 'SAVINGS', 'PURCHASE', 'TRAVEL',
        'EDUCATION', 'EMERGENCY_FUND', 'RETIREMENT'
      )`,
    ),
    check("chk_financial_goals_amount", sql`${table.targetAmount} > 0`),
    check("chk_financial_goals_currency", sql`${table.currencyCode} ~ '^[A-Z]{3}$'`),
    check(
      "chk_financial_goals_priority",
      sql`${table.priority} in ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL')`,
    ),
    check(
      "chk_financial_goals_status",
      sql`${table.status} in ('ACTIVE', 'PAUSED', 'COMPLETED', 'CANCELLED')`,
    ),
    check(
      "chk_financial_goals_completed_at",
      sql`${table.status} <> 'COMPLETED' or ${table.completedAt} is not null`,
    ),
    check(
      "chk_financial_goals_cancelled_at",
      sql`${table.status} <> 'CANCELLED' or ${table.cancelledAt} is not null`,
    ),
  ],
);

export type FinancialGoal = typeof financialGoals.$inferSelect;
export type NewFinancialGoal = typeof financialGoals.$inferInsert;

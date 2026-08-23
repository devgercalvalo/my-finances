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
} from "drizzle-orm/pg-core";
import { authUsers } from "../auth-users-ref";
import { financialTransactions } from "../money/transactions";
import { financialGoals } from "./goals";

/**
 * goal_contributions
 *
 * Vincula una aportación real (respaldada por una transacción existente)
 * a una meta (docs/02-architecture/database.md, sección 26). Nunca se
 * crean movimientos ni transacciones desde aquí (RN-GOL-005/006).
 */
export const goalContributions = pgTable(
  "goal_contributions",
  {
    contributionId: uuid("contribution_id").primaryKey().defaultRandom(),
    goalId: uuid("goal_id")
      .notNull()
      .references(() => financialGoals.goalId, { onDelete: "restrict" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => authUsers.id, { onDelete: "restrict" }),
    transactionId: uuid("transaction_id")
      .notNull()
      .references(() => financialTransactions.transactionId, { onDelete: "restrict" }),
    amount: numeric("amount", { precision: 19, scale: 4 }).notNull(),
    currencyCode: char("currency_code", { length: 3 }).notNull(),
    contributionDate: date("contribution_date").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("idx_goal_contributions_goal").on(table.goalId),
    index("idx_goal_contributions_transaction").on(table.transactionId),
    check("chk_goal_contributions_amount", sql`${table.amount} > 0`),
    check("chk_goal_contributions_currency", sql`${table.currencyCode} ~ '^[A-Z]{3}$'`),
  ],
);

export type GoalContribution = typeof goalContributions.$inferSelect;
export type NewGoalContribution = typeof goalContributions.$inferInsert;

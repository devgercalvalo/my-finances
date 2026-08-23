import { sql } from "drizzle-orm";
import {
  AnyPgColumn,
  check,
  date,
  index,
  pgTable,
  text,
  timestamp,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
import { authUsers } from "../auth-users-ref";
import { financialCategories } from "./categories";

/**
 * financial_transactions
 *
 * Representa un evento financiero (ADR-002: Transaction ≠ Movement).
 * Ver docs/02-architecture/database.md, sección 12, y
 * docs/01-domain/transactions.md.
 */
export const financialTransactions = pgTable(
  "financial_transactions",
  {
    transactionId: uuid("transaction_id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => authUsers.id, { onDelete: "restrict" }),
    categoryId: uuid("category_id").references(() => financialCategories.categoryId, {
      onDelete: "restrict",
    }),
    transactionType: varchar("transaction_type", { length: 40 }).notNull(),
    description: varchar("description", { length: 255 }).notNull(),
    notes: text("notes"),
    operationDate: date("operation_date").notNull(),
    status: varchar("status", { length: 30 }).notNull().default("PENDING"),
    reversedTransactionId: uuid("reversed_transaction_id").references(
      (): AnyPgColumn => financialTransactions.transactionId,
      { onDelete: "restrict" },
    ),
    confirmedAt: timestamp("confirmed_at", { withTimezone: true }),
    reversedAt: timestamp("reversed_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("idx_financial_transactions_user_date").on(table.userId, table.operationDate),
    index("idx_financial_transactions_user_status").on(table.userId, table.status),
    index("idx_financial_transactions_user_type").on(table.userId, table.transactionType),
    index("idx_financial_transactions_category").on(table.categoryId),
    index("idx_financial_transactions_reversed_transaction").on(
      table.reversedTransactionId,
    ),
    check(
      "chk_financial_transactions_type",
      sql`${table.transactionType} in (
        'INCOME', 'EXPENSE', 'TRANSFER', 'CREDIT_CARD_PAYMENT',
        'ADJUSTMENT', 'REVERSAL'
      )`,
    ),
    check(
      "chk_financial_transactions_status",
      sql`${table.status} in ('PENDING', 'CONFIRMED', 'REVERSED', 'CANCELLED')`,
    ),
    check(
      "chk_financial_transactions_confirmed_at",
      sql`${table.status} <> 'CONFIRMED' or ${table.confirmedAt} is not null`,
    ),
    check(
      "chk_financial_transactions_reversed_at",
      sql`${table.status} <> 'REVERSED' or ${table.reversedAt} is not null`,
    ),
    check(
      "chk_financial_transactions_reversal_reference",
      sql`${table.transactionType} <> 'REVERSAL' or ${table.reversedTransactionId} is not null`,
    ),
    check(
      "chk_financial_transactions_not_self_reversal",
      sql`${table.transactionId} <> ${table.reversedTransactionId}`,
    ),
  ],
);

export type FinancialTransaction = typeof financialTransactions.$inferSelect;
export type NewFinancialTransaction = typeof financialTransactions.$inferInsert;

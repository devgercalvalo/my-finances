import { sql } from "drizzle-orm";
import {
  char,
  check,
  index,
  numeric,
  pgTable,
  timestamp,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
import { authUsers } from "../auth-users-ref";
import { financialAccounts } from "./accounts";
import { financialTransactions } from "./transactions";

/**
 * financial_movements
 *
 * El efecto firmado de una transacción sobre una cuenta. Fuente única de
 * verdad para calcular saldos (Balance = Σ movimientos confirmados).
 * Ver docs/02-architecture/database.md, sección 13, y
 * docs/01-domain/movements.md.
 *
 * `amount` es firmado (positivo incrementa el saldo, negativo lo
 * disminuye); no existe un campo redundante DEBIT/CREDIT.
 */
export const financialMovements = pgTable(
  "financial_movements",
  {
    movementId: uuid("movement_id").primaryKey().defaultRandom(),
    transactionId: uuid("transaction_id")
      .notNull()
      .references(() => financialTransactions.transactionId, { onDelete: "restrict" }),
    accountId: uuid("account_id")
      .notNull()
      .references(() => financialAccounts.accountId, { onDelete: "restrict" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => authUsers.id, { onDelete: "restrict" }),
    amount: numeric("amount", { precision: 19, scale: 4 }).notNull(),
    currencyCode: char("currency_code", { length: 3 }).notNull(),
    status: varchar("status", { length: 30 }).notNull().default("PENDING"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("idx_financial_movements_transaction").on(table.transactionId),
    index("idx_financial_movements_account").on(table.accountId),
    index("idx_financial_movements_user_account").on(table.userId, table.accountId),
    index("idx_financial_movements_account_status").on(table.accountId, table.status),
    check("chk_financial_movements_amount", sql`${table.amount} <> 0`),
    check("chk_financial_movements_currency", sql`${table.currencyCode} ~ '^[A-Z]{3}$'`),
    check(
      "chk_financial_movements_status",
      sql`${table.status} in ('PENDING', 'CONFIRMED', 'REVERSED')`,
    ),
  ],
);

export type FinancialMovement = typeof financialMovements.$inferSelect;
export type NewFinancialMovement = typeof financialMovements.$inferInsert;

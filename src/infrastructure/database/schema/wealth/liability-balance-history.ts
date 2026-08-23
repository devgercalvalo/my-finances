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
import { financialTransactions } from "../money/transactions";
import { liabilities } from "./liabilities";

/**
 * liability_balance_history
 *
 * Historial del saldo pendiente de un pasivo (docs/02-architecture/database.md,
 * sección 32). Nunca se edita para reemplazar valores previos; una
 * corrección se registra como un nuevo registro (RN-LIA-004).
 *
 * `transactionId` es opcional: durante el MVP la actualización es manual
 * (LIA-003, docs/03-features/liabilities.md sección 12) y normalmente no
 * referencia ninguna transacción; queda reservado para una futura
 * automatización.
 */
export const liabilityBalanceHistory = pgTable(
  "liability_balance_history",
  {
    liabilityBalanceId: uuid("liability_balance_id").primaryKey().defaultRandom(),
    liabilityId: uuid("liability_id")
      .notNull()
      .references(() => liabilities.liabilityId, { onDelete: "restrict" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => authUsers.id, { onDelete: "restrict" }),
    balanceDate: date("balance_date").notNull(),
    outstandingBalance: numeric("outstanding_balance", {
      precision: 19,
      scale: 4,
    }).notNull(),
    currencyCode: char("currency_code", { length: 3 }).notNull(),
    source: varchar("source", { length: 50 }).notNull().default("MANUAL"),
    transactionId: uuid("transaction_id").references(
      () => financialTransactions.transactionId,
      { onDelete: "restrict" },
    ),
    notes: text("notes"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("idx_liability_balance_history_liability_date").on(
      table.liabilityId,
      table.balanceDate,
    ),
    index("idx_liability_balance_history_transaction").on(table.transactionId),
    check("chk_liability_balance_history_balance", sql`${table.outstandingBalance} >= 0`),
    check(
      "chk_liability_balance_history_currency",
      sql`${table.currencyCode} ~ '^[A-Z]{3}$'`,
    ),
    check(
      "chk_liability_balance_history_source",
      sql`${table.source} in ('MANUAL', 'PAYMENT', 'IMPORT', 'ADJUSTMENT')`,
    ),
  ],
);

export type LiabilityBalanceHistory = typeof liabilityBalanceHistory.$inferSelect;
export type NewLiabilityBalanceHistory = typeof liabilityBalanceHistory.$inferInsert;

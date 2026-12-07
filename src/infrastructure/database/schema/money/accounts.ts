import { sql } from "drizzle-orm";
import {
  char,
  check,
  date,
  index,
  pgTable,
  smallint,
  text,
  timestamp,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
import { authUsers } from "../auth-users-ref";

/**
 * financial_accounts
 *
 * Contenedores financieros del usuario (bancos, efectivo, wallets,
 * inversión, tarjetas de crédito). Ver docs/02-architecture/database.md,
 * sección 10, y docs/01-domain/accounts.md.
 *
 * El saldo NUNCA se almacena aquí: se deriva de financial_movements
 * (RN-ACC-003). Las tarjetas de crédito son cuentas tipo CREDIT_CARD,
 * no una entidad independiente (ADR-001).
 */
export const financialAccounts = pgTable(
  "financial_accounts",
  {
    accountId: uuid("account_id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => authUsers.id, { onDelete: "restrict" }),
    name: varchar("name", { length: 150 }).notNull(),
    accountType: varchar("account_type", { length: 40 }).notNull(),
    currencyCode: char("currency_code", { length: 3 }).notNull(),
    institutionName: varchar("institution_name", { length: 150 }),
    description: text("description"),
    status: varchar("status", { length: 30 }).notNull().default("ACTIVE"),
    openedOn: date("opened_on"),
    // Solo tarjetas de crédito (docs/03-features/credit-card-reminders.md):
    // día del mes del corte y día límite de pago. Si el mes no tiene ese día
    // (31 en febrero) se usa el último día del mes.
    statementDay: smallint("statement_day"),
    paymentDueDay: smallint("payment_due_day"),
    archivedAt: timestamp("archived_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("idx_financial_accounts_user").on(table.userId),
    index("idx_financial_accounts_user_status").on(table.userId, table.status),
    index("idx_financial_accounts_user_type").on(table.userId, table.accountType),
    check(
      "chk_financial_accounts_type",
      sql`${table.accountType} in (
        'BANK_ACCOUNT', 'CASH', 'DIGITAL_WALLET', 'CREDIT_CARD',
        'INVESTMENT_ACCOUNT', 'LOAN_ACCOUNT', 'SAVINGS_ACCOUNT'
      )`,
    ),
    check(
      "chk_financial_accounts_status",
      sql`${table.status} in ('ACTIVE', 'INACTIVE', 'ARCHIVED')`,
    ),
    check("chk_financial_accounts_currency", sql`${table.currencyCode} ~ '^[A-Z]{3}$'`),
    check(
      "chk_financial_accounts_card_days",
      sql`(${table.statementDay} is null and ${table.paymentDueDay} is null)
        or (${table.accountType} = 'CREDIT_CARD'
          and ${table.statementDay} between 1 and 31
          and ${table.paymentDueDay} between 1 and 31)`,
    ),
    check(
      "chk_financial_accounts_archived",
      sql`${table.status} <> 'ARCHIVED' or ${table.archivedAt} is not null`,
    ),
  ],
);

export type FinancialAccount = typeof financialAccounts.$inferSelect;
export type NewFinancialAccount = typeof financialAccounts.$inferInsert;

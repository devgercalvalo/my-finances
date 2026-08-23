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
 * liabilities
 *
 * Obligaciones patrimoniales (docs/02-architecture/database.md, sección
 * 31, y docs/01-domain/liabilities.md). Las tarjetas de crédito nunca se
 * duplican aquí (RN-LIA-006): su deuda vive en `financial_accounts`.
 */
export const liabilities = pgTable(
  "liabilities",
  {
    liabilityId: uuid("liability_id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => authUsers.id, { onDelete: "restrict" }),
    name: varchar("name", { length: 150 }).notNull(),
    liabilityType: varchar("liability_type", { length: 40 }).notNull(),
    description: text("description"),
    originalAmount: numeric("original_amount", { precision: 19, scale: 4 }),
    currencyCode: char("currency_code", { length: 3 }).notNull(),
    contractedOn: date("contracted_on"),
    estimatedPayoffDate: date("estimated_payoff_date"),
    status: varchar("status", { length: 30 }).notNull().default("ACTIVE"),
    paidAt: timestamp("paid_at", { withTimezone: true }),
    cancelledAt: timestamp("cancelled_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("idx_liabilities_user_status").on(table.userId, table.status),
    index("idx_liabilities_user_type").on(table.userId, table.liabilityType),
    check(
      "chk_liabilities_type",
      sql`${table.liabilityType} in ('MORTGAGE', 'AUTO_LOAN', 'PERSONAL_LOAN', 'BUSINESS_LOAN', 'FAMILY_LOAN', 'OTHER')`,
    ),
    check(
      "chk_liabilities_original_amount",
      sql`${table.originalAmount} is null or ${table.originalAmount} >= 0`,
    ),
    check("chk_liabilities_currency", sql`${table.currencyCode} ~ '^[A-Z]{3}$'`),
    check(
      "chk_liabilities_status",
      sql`${table.status} in ('ACTIVE', 'PAID', 'CANCELLED')`,
    ),
    check(
      "chk_liabilities_paid_at",
      sql`${table.status} <> 'PAID' or ${table.paidAt} is not null`,
    ),
    check(
      "chk_liabilities_cancelled_at",
      sql`${table.status} <> 'CANCELLED' or ${table.cancelledAt} is not null`,
    ),
  ],
);

export type Liability = typeof liabilities.$inferSelect;
export type NewLiability = typeof liabilities.$inferInsert;

import { sql } from "drizzle-orm";
import {
  check,
  date,
  pgTable,
  timestamp,
  unique,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
import { authUsers } from "../auth-users-ref";
import { financialAccounts } from "../money/accounts";

/**
 * reminder_deliveries
 *
 * Bitácora de recordatorios ya enviados. La restricción única garantiza que
 * cada recordatorio (tarjeta + tipo + fecha local) se envíe UNA sola vez,
 * aunque el cron corra cada hora o la Pi se reinicie: el envío primero
 * "reclama" la fila (INSERT … ON CONFLICT DO NOTHING) y solo si la insertó
 * manda la notificación.
 */
export const reminderDeliveries = pgTable(
  "reminder_deliveries",
  {
    deliveryId: uuid("delivery_id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => authUsers.id, { onDelete: "cascade" }),
    accountId: uuid("account_id")
      .notNull()
      .references(() => financialAccounts.accountId, { onDelete: "cascade" }),
    reminderType: varchar("reminder_type", { length: 40 }).notNull(),
    reminderDate: date("reminder_date").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    unique("uq_reminder_deliveries_once").on(
      table.accountId,
      table.reminderType,
      table.reminderDate,
    ),
    check(
      "chk_reminder_deliveries_type",
      sql`${table.reminderType} in ('STATEMENT_DAY', 'PAYMENT_DUE_SOON')`,
    ),
  ],
);

import { sql } from "drizzle-orm";
import { char, check, pgTable, timestamp, uuid, varchar } from "drizzle-orm/pg-core";
import { authUsers } from "../auth-users-ref";

/**
 * user_financial_profiles
 *
 * Preferencias financieras y regionales del usuario.
 * Ver docs/02-architecture/database.md, sección 8.
 *
 * Se crea automáticamente (idempotente) en el primer inicio de sesión
 * exitoso (docs/03-features/authentication.md, RN-AUTH-009).
 */
export const userFinancialProfiles = pgTable(
  "user_financial_profiles",
  {
    userId: uuid("user_id")
      .primaryKey()
      .references(() => authUsers.id, { onDelete: "cascade" }),
    displayName: varchar("display_name", { length: 150 }),
    baseCurrency: char("base_currency", { length: 3 }).notNull().default("MXN"),
    locale: varchar("locale", { length: 20 }).notNull().default("es-MX"),
    timeZone: varchar("time_zone", { length: 100 })
      .notNull()
      .default("America/Mexico_City"),
    status: varchar("status", { length: 30 }).notNull().default("ACTIVE"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    check(
      "chk_user_financial_profiles_status",
      sql`${table.status} in ('ACTIVE', 'INACTIVE')`,
    ),
  ],
);

export type UserFinancialProfile = typeof userFinancialProfiles.$inferSelect;
export type NewUserFinancialProfile = typeof userFinancialProfiles.$inferInsert;

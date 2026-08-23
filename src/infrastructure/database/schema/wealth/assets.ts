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
 * assets
 *
 * Bienes y recursos patrimoniales (docs/02-architecture/database.md,
 * sección 29, y docs/01-domain/assets.md). El valor vigente nunca se
 * guarda aquí: siempre se deriva de `asset_valuations` (RN-AST-002).
 *
 * El dinero ya representado por una cuenta de Money no debe duplicarse
 * aquí como activo `CASH` manual (RN-AST-005).
 */
export const assets = pgTable(
  "assets",
  {
    assetId: uuid("asset_id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => authUsers.id, { onDelete: "restrict" }),
    name: varchar("name", { length: 150 }).notNull(),
    assetType: varchar("asset_type", { length: 40 }).notNull(),
    description: text("description"),
    currencyCode: char("currency_code", { length: 3 }).notNull(),
    acquisitionDate: date("acquisition_date"),
    acquisitionValue: numeric("acquisition_value", { precision: 19, scale: 4 }),
    status: varchar("status", { length: 30 }).notNull().default("ACTIVE"),
    soldAt: timestamp("sold_at", { withTimezone: true }),
    disposedAt: timestamp("disposed_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("idx_assets_user_status").on(table.userId, table.status),
    index("idx_assets_user_type").on(table.userId, table.assetType),
    check(
      "chk_assets_type",
      sql`${table.assetType} in ('CASH', 'INVESTMENT', 'REAL_ESTATE', 'VEHICLE', 'BUSINESS', 'OTHER')`,
    ),
    check("chk_assets_currency", sql`${table.currencyCode} ~ '^[A-Z]{3}$'`),
    check(
      "chk_assets_acquisition_value",
      sql`${table.acquisitionValue} is null or ${table.acquisitionValue} >= 0`,
    ),
    check("chk_assets_status", sql`${table.status} in ('ACTIVE', 'SOLD', 'DISPOSED')`),
    check(
      "chk_assets_sold_at",
      sql`${table.status} <> 'SOLD' or ${table.soldAt} is not null`,
    ),
    check(
      "chk_assets_disposed_at",
      sql`${table.status} <> 'DISPOSED' or ${table.disposedAt} is not null`,
    ),
  ],
);

export type Asset = typeof assets.$inferSelect;
export type NewAsset = typeof assets.$inferInsert;

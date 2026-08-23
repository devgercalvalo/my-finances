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
  uniqueIndex,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
import { authUsers } from "../auth-users-ref";
import { assets } from "./assets";

/**
 * asset_valuations
 *
 * Historial del valor de un activo (docs/02-architecture/database.md,
 * sección 30). Nunca se edita ni se elimina; una corrección se registra
 * como una nueva valuación (RN-AST-003).
 */
export const assetValuations = pgTable(
  "asset_valuations",
  {
    valuationId: uuid("valuation_id").primaryKey().defaultRandom(),
    assetId: uuid("asset_id")
      .notNull()
      .references(() => assets.assetId, { onDelete: "restrict" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => authUsers.id, { onDelete: "restrict" }),
    valuationDate: date("valuation_date").notNull(),
    value: numeric("value", { precision: 19, scale: 4 }).notNull(),
    currencyCode: char("currency_code", { length: 3 }).notNull(),
    source: varchar("source", { length: 50 }).notNull().default("MANUAL"),
    notes: text("notes"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("uq_asset_valuations_asset_date_source").on(
      table.assetId,
      table.valuationDate,
      table.source,
    ),
    index("idx_asset_valuations_asset_date").on(table.assetId, table.valuationDate),
    check("chk_asset_valuations_value", sql`${table.value} >= 0`),
    check("chk_asset_valuations_currency", sql`${table.currencyCode} ~ '^[A-Z]{3}$'`),
    check(
      "chk_asset_valuations_source",
      sql`${table.source} in ('MANUAL', 'PURCHASE', 'MARKET', 'ESTIMATE', 'IMPORT')`,
    ),
  ],
);

export type AssetValuation = typeof assetValuations.$inferSelect;
export type NewAssetValuation = typeof assetValuations.$inferInsert;

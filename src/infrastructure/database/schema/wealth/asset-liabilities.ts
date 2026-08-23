import { sql } from "drizzle-orm";
import {
  check,
  pgTable,
  primaryKey,
  timestamp,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
import { assets } from "./assets";
import { liabilities } from "./liabilities";

/**
 * asset_liabilities
 *
 * Relaciona activos con pasivos (docs/02-architecture/database.md,
 * sección 33) — por ejemplo, una casa con su hipoteca. Puramente
 * informativa: no modifica el valor de ninguno de los dos (RN-LIA-007,
 * RN-AST-006).
 */
export const assetLiabilities = pgTable(
  "asset_liabilities",
  {
    assetId: uuid("asset_id")
      .notNull()
      .references(() => assets.assetId, { onDelete: "restrict" }),
    liabilityId: uuid("liability_id")
      .notNull()
      .references(() => liabilities.liabilityId, { onDelete: "restrict" }),
    relationshipType: varchar("relationship_type", { length: 30 })
      .notNull()
      .default("FINANCES"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    primaryKey({ columns: [table.assetId, table.liabilityId] }),
    check(
      "chk_asset_liabilities_relationship",
      sql`${table.relationshipType} in ('FINANCES', 'SECURED_BY', 'RELATED')`,
    ),
  ],
);

export type AssetLiability = typeof assetLiabilities.$inferSelect;
export type NewAssetLiability = typeof assetLiabilities.$inferInsert;

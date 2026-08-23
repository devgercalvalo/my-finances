import { sql } from "drizzle-orm";
import {
  AnyPgColumn,
  check,
  index,
  integer,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
import { authUsers } from "../auth-users-ref";

/**
 * financial_categories
 *
 * Clasificación jerárquica (máximo 2 niveles durante el MVP, ver
 * docs/03-features/categories.md RN-CAT-004) de ingresos y gastos.
 * Ver docs/02-architecture/database.md, sección 11.
 */
export const financialCategories = pgTable(
  "financial_categories",
  {
    categoryId: uuid("category_id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => authUsers.id, { onDelete: "restrict" }),
    parentCategoryId: uuid("parent_category_id").references(
      (): AnyPgColumn => financialCategories.categoryId,
      { onDelete: "restrict" },
    ),
    name: varchar("name", { length: 120 }).notNull(),
    categoryType: varchar("category_type", { length: 20 }).notNull(),
    description: text("description"),
    icon: varchar("icon", { length: 100 }),
    color: varchar("color", { length: 20 }),
    displayOrder: integer("display_order").notNull().default(0),
    status: varchar("status", { length: 30 }).notNull().default("ACTIVE"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("idx_financial_categories_user").on(table.userId),
    index("idx_financial_categories_parent").on(table.parentCategoryId),
    index("idx_financial_categories_user_type_status").on(
      table.userId,
      table.categoryType,
      table.status,
    ),
    uniqueIndex("uq_financial_categories_root_name")
      .on(table.userId, table.categoryType, sql`lower(${table.name})`)
      .where(sql`${table.parentCategoryId} is null`),
    uniqueIndex("uq_financial_categories_child_name")
      .on(
        table.userId,
        table.parentCategoryId,
        table.categoryType,
        sql`lower(${table.name})`,
      )
      .where(sql`${table.parentCategoryId} is not null`),
    check(
      "chk_financial_categories_type",
      sql`${table.categoryType} in ('INCOME', 'EXPENSE')`,
    ),
    check(
      "chk_financial_categories_status",
      sql`${table.status} in ('ACTIVE', 'INACTIVE')`,
    ),
    check(
      "chk_financial_categories_not_self_parent",
      sql`${table.categoryId} <> ${table.parentCategoryId}`,
    ),
  ],
);

export type FinancialCategory = typeof financialCategories.$inferSelect;
export type NewFinancialCategory = typeof financialCategories.$inferInsert;

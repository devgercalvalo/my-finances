import { and, asc, eq, ilike, sql } from "drizzle-orm";
import { db } from "@/infrastructure/database/client";
import { financialAccounts, financialMovements } from "@/infrastructure/database/schema";

export type ListAccountsFilters = {
  status?: string;
  accountType?: string;
  search?: string;
};

export type AccountListItem = {
  accountId: string;
  name: string;
  accountType: string;
  currencyCode: string;
  institutionName: string | null;
  status: string;
  balance: string;
};

/**
 * Lista las cuentas del usuario con su saldo calculado
 * (docs/03-features/accounts.md, sección 13: Saldo = Σ movimientos
 * confirmados; RN-ACC-003).
 *
 * Orden por defecto: activas primero, alfabéticamente (sección 15).
 */
export async function listAccounts(
  userId: string,
  filters: ListAccountsFilters = {},
): Promise<AccountListItem[]> {
  const conditions = [eq(financialAccounts.userId, userId)];

  if (filters.status) {
    conditions.push(eq(financialAccounts.status, filters.status));
  }
  if (filters.accountType) {
    conditions.push(eq(financialAccounts.accountType, filters.accountType));
  }
  if (filters.search) {
    conditions.push(ilike(financialAccounts.name, `%${filters.search}%`));
  }

  return db
    .select({
      accountId: financialAccounts.accountId,
      name: financialAccounts.name,
      accountType: financialAccounts.accountType,
      currencyCode: financialAccounts.currencyCode,
      institutionName: financialAccounts.institutionName,
      status: financialAccounts.status,
      balance: sql<string>`COALESCE(SUM(${financialMovements.amount}) FILTER (WHERE ${financialMovements.status} = 'CONFIRMED'), 0)`,
    })
    .from(financialAccounts)
    .leftJoin(
      financialMovements,
      eq(financialMovements.accountId, financialAccounts.accountId),
    )
    .where(and(...conditions))
    .groupBy(financialAccounts.accountId)
    .orderBy(
      sql`CASE ${financialAccounts.status} WHEN 'ACTIVE' THEN 0 WHEN 'INACTIVE' THEN 1 ELSE 2 END`,
      asc(financialAccounts.name),
    );
}

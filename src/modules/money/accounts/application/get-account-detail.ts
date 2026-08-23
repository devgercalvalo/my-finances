import { and, eq, sql } from "drizzle-orm";
import { db } from "@/infrastructure/database/client";
import { financialAccounts, financialMovements } from "@/infrastructure/database/schema";
import type { AccountListItem } from "./list-accounts";

export type AccountDetail = AccountListItem & {
  description: string | null;
  openedOn: string | null;
};

/**
 * Devuelve el detalle de una cuenta (con saldo derivado) siempre que
 * pertenezca al usuario autenticado (RN-ACC-008). `null` si no existe o
 * es ajena — el llamador decide cómo traducir eso (404, AccountNotFoundError).
 */
export async function getAccountDetail(
  userId: string,
  accountId: string,
): Promise<AccountDetail | null> {
  const [row] = await db
    .select({
      accountId: financialAccounts.accountId,
      name: financialAccounts.name,
      accountType: financialAccounts.accountType,
      currencyCode: financialAccounts.currencyCode,
      institutionName: financialAccounts.institutionName,
      description: financialAccounts.description,
      openedOn: financialAccounts.openedOn,
      status: financialAccounts.status,
      balance: sql<string>`COALESCE(SUM(${financialMovements.amount}) FILTER (WHERE ${financialMovements.status} = 'CONFIRMED'), 0)`,
    })
    .from(financialAccounts)
    .leftJoin(
      financialMovements,
      eq(financialMovements.accountId, financialAccounts.accountId),
    )
    .where(
      and(
        eq(financialAccounts.accountId, accountId),
        eq(financialAccounts.userId, userId),
      ),
    )
    .groupBy(financialAccounts.accountId);

  return row ?? null;
}

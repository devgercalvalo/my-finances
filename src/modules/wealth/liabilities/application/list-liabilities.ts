import { and, eq, sql } from "drizzle-orm";
import { db } from "@/infrastructure/database/client";
import {
  assetLiabilities,
  assets,
  liabilities,
  liabilityBalanceHistory,
} from "@/infrastructure/database/schema";

export type LiabilityListItem = {
  liabilityId: string;
  name: string;
  liabilityType: string;
  currencyCode: string;
  outstandingBalance: string;
  lastBalanceDate: string;
  relatedAssetId: string | null;
  relatedAssetName: string | null;
  status: string;
};

export type ListLiabilitiesFilters = {
  status?: string;
  liabilityType?: string;
};

/**
 * Lista los pasivos del usuario con su saldo vigente (RN-LIA-002;
 * docs/04-api/liabilities.md, sección 3). Las tarjetas de crédito nunca
 * aparecen aquí (RN-LIA-006): su deuda vive en Money.
 */
export async function listLiabilities(
  userId: string,
  filters: ListLiabilitiesFilters = {},
): Promise<LiabilityListItem[]> {
  const conditions = [eq(liabilities.userId, userId)];
  if (filters.status) {
    conditions.push(eq(liabilities.status, filters.status));
  }
  if (filters.liabilityType) {
    conditions.push(eq(liabilities.liabilityType, filters.liabilityType));
  }

  const latestBalances = db
    .selectDistinctOn([liabilityBalanceHistory.liabilityId], {
      liabilityId: liabilityBalanceHistory.liabilityId,
      outstandingBalance: liabilityBalanceHistory.outstandingBalance,
      balanceDate: liabilityBalanceHistory.balanceDate,
    })
    .from(liabilityBalanceHistory)
    .orderBy(
      liabilityBalanceHistory.liabilityId,
      sql`${liabilityBalanceHistory.balanceDate} desc`,
      sql`${liabilityBalanceHistory.createdAt} desc`,
    )
    .as("latest_balances");

  const rows = await db
    .select({
      liabilityId: liabilities.liabilityId,
      name: liabilities.name,
      liabilityType: liabilities.liabilityType,
      currencyCode: liabilities.currencyCode,
      status: liabilities.status,
      outstandingBalance: latestBalances.outstandingBalance,
      lastBalanceDate: latestBalances.balanceDate,
      relatedAssetId: assetLiabilities.assetId,
      relatedAssetName: assets.name,
    })
    .from(liabilities)
    .innerJoin(latestBalances, eq(latestBalances.liabilityId, liabilities.liabilityId))
    .leftJoin(assetLiabilities, eq(assetLiabilities.liabilityId, liabilities.liabilityId))
    .leftJoin(assets, eq(assets.assetId, assetLiabilities.assetId))
    .where(and(...conditions))
    .orderBy(liabilities.name);

  return rows;
}

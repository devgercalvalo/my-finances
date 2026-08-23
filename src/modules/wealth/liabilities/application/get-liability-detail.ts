import { and, desc, eq } from "drizzle-orm";
import { db } from "@/infrastructure/database/client";
import {
  assetLiabilities,
  assets,
  liabilities,
  liabilityBalanceHistory,
} from "@/infrastructure/database/schema";

export type LiabilityBalanceItem = {
  liabilityBalanceId: string;
  balanceDate: string;
  outstandingBalance: string;
  currencyCode: string;
  source: string;
  notes: string | null;
};

export type LiabilityDetail = {
  liabilityId: string;
  name: string;
  liabilityType: string;
  description: string | null;
  currencyCode: string;
  originalAmount: string | null;
  contractedOn: string | null;
  estimatedPayoffDate: string | null;
  status: string;
  outstandingBalance: string;
  lastBalanceDate: string;
  relatedAssetId: string | null;
  relatedAssetName: string | null;
  balanceHistory: LiabilityBalanceItem[];
};

/**
 * Devuelve el detalle de un pasivo con su historial completo de saldo
 * (docs/04-api/liabilities.md, sección 8). `null` si no existe o es ajeno
 * (RN-LIA-009).
 */
export async function getLiabilityDetail(
  userId: string,
  liabilityId: string,
): Promise<LiabilityDetail | null> {
  const [liability] = await db
    .select()
    .from(liabilities)
    .where(and(eq(liabilities.liabilityId, liabilityId), eq(liabilities.userId, userId)));

  if (!liability) {
    return null;
  }

  const [balanceRows, [link]] = await Promise.all([
    db
      .select()
      .from(liabilityBalanceHistory)
      .where(eq(liabilityBalanceHistory.liabilityId, liabilityId))
      .orderBy(
        desc(liabilityBalanceHistory.balanceDate),
        desc(liabilityBalanceHistory.createdAt),
      ),
    db
      .select({ assetId: assetLiabilities.assetId, assetName: assets.name })
      .from(assetLiabilities)
      .innerJoin(assets, eq(assets.assetId, assetLiabilities.assetId))
      .where(eq(assetLiabilities.liabilityId, liabilityId)),
  ]);

  const latest = balanceRows[0];

  return {
    liabilityId: liability.liabilityId,
    name: liability.name,
    liabilityType: liability.liabilityType,
    description: liability.description,
    currencyCode: liability.currencyCode,
    originalAmount: liability.originalAmount,
    contractedOn: liability.contractedOn,
    estimatedPayoffDate: liability.estimatedPayoffDate,
    status: liability.status,
    outstandingBalance: latest?.outstandingBalance ?? "0.0000",
    lastBalanceDate:
      latest?.balanceDate ?? liability.createdAt.toISOString().slice(0, 10),
    relatedAssetId: link?.assetId ?? null,
    relatedAssetName: link?.assetName ?? null,
    balanceHistory: balanceRows,
  };
}

import { and, eq, sql } from "drizzle-orm";
import { db } from "@/infrastructure/database/client";
import { assetValuations, assets } from "@/infrastructure/database/schema";

export type AssetListItem = {
  assetId: string;
  name: string;
  assetType: string;
  currencyCode: string;
  currentValue: string;
  lastValuationDate: string;
  status: string;
};

export type ListAssetsFilters = {
  status?: string;
  assetType?: string;
};

/**
 * Lista los activos del usuario con su valor vigente (RN-AST-002;
 * docs/04-api/assets.md, sección 3): la valuación más reciente por fecha,
 * resuelta en una sola consulta eficiente vía `DISTINCT ON`
 * (docs/03-features/assets.md, sección 18).
 */
export async function listAssets(
  userId: string,
  filters: ListAssetsFilters = {},
): Promise<AssetListItem[]> {
  const conditions = [eq(assets.userId, userId)];
  if (filters.status) {
    conditions.push(eq(assets.status, filters.status));
  }
  if (filters.assetType) {
    conditions.push(eq(assets.assetType, filters.assetType));
  }

  const latestValuations = db
    .selectDistinctOn([assetValuations.assetId], {
      assetId: assetValuations.assetId,
      value: assetValuations.value,
      valuationDate: assetValuations.valuationDate,
    })
    .from(assetValuations)
    .orderBy(
      assetValuations.assetId,
      sql`${assetValuations.valuationDate} desc`,
      sql`${assetValuations.createdAt} desc`,
    )
    .as("latest_valuations");

  const rows = await db
    .select({
      assetId: assets.assetId,
      name: assets.name,
      assetType: assets.assetType,
      currencyCode: assets.currencyCode,
      status: assets.status,
      currentValue: latestValuations.value,
      lastValuationDate: latestValuations.valuationDate,
    })
    .from(assets)
    .innerJoin(latestValuations, eq(latestValuations.assetId, assets.assetId))
    .where(and(...conditions))
    .orderBy(assets.name);

  return rows;
}

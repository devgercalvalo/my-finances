import { and, desc, eq } from "drizzle-orm";
import { db } from "@/infrastructure/database/client";
import { assetValuations, assets } from "@/infrastructure/database/schema";

export type AssetValuationItem = {
  valuationId: string;
  valuationDate: string;
  value: string;
  currencyCode: string;
  source: string;
  notes: string | null;
};

export type AssetDetail = {
  assetId: string;
  name: string;
  assetType: string;
  description: string | null;
  currencyCode: string;
  acquisitionDate: string | null;
  acquisitionValue: string | null;
  status: string;
  currentValue: string;
  lastValuationDate: string;
  valuations: AssetValuationItem[];
};

/**
 * Devuelve el detalle de un activo con su historial completo de
 * valuaciones, ordenado por fecha descendente (docs/04-api/assets.md,
 * sección 8). `null` si no existe o es ajeno (RN-AST-007).
 */
export async function getAssetDetail(
  userId: string,
  assetId: string,
): Promise<AssetDetail | null> {
  const [asset] = await db
    .select()
    .from(assets)
    .where(and(eq(assets.assetId, assetId), eq(assets.userId, userId)));

  if (!asset) {
    return null;
  }

  const valuationRows = await db
    .select()
    .from(assetValuations)
    .where(eq(assetValuations.assetId, assetId))
    .orderBy(desc(assetValuations.valuationDate), desc(assetValuations.createdAt));

  const latest = valuationRows[0];

  return {
    assetId: asset.assetId,
    name: asset.name,
    assetType: asset.assetType,
    description: asset.description,
    currencyCode: asset.currencyCode,
    acquisitionDate: asset.acquisitionDate,
    acquisitionValue: asset.acquisitionValue,
    status: asset.status,
    currentValue: latest?.value ?? "0.0000",
    lastValuationDate:
      latest?.valuationDate ?? asset.createdAt.toISOString().slice(0, 10),
    valuations: valuationRows,
  };
}

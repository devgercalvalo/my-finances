import { and, eq } from "drizzle-orm";
import { db } from "@/infrastructure/database/client";
import { assetValuations, assets } from "@/infrastructure/database/schema";
import { err, ok, type Result } from "@/shared/domain/result";
import { Money } from "@/shared/money/money";
import { AssetNotFoundError } from "../domain/asset-errors";
import type { ValuationSource } from "../domain/asset-type";

export type RegisterValuationInput = {
  valuationDate: string;
  value: string;
  source: ValuationSource;
  notes?: string | null;
};

/**
 * Agrega una nueva valuación sin sobrescribir las anteriores (RN-AST-003;
 * docs/04-api/assets.md, sección 7). El valor vigente del activo pasa a
 * ser esta valuación solo si es la más reciente por fecha (RN-AST-002,
 * ver `list-assets.ts`/`get-asset-detail.ts`).
 */
export async function registerValuation(
  userId: string,
  assetId: string,
  input: RegisterValuationInput,
): Promise<Result<{ valuationId: string }, AssetNotFoundError>> {
  const [asset] = await db
    .select({ assetId: assets.assetId, currencyCode: assets.currencyCode })
    .from(assets)
    .where(and(eq(assets.assetId, assetId), eq(assets.userId, userId)));

  if (!asset) {
    return err(new AssetNotFoundError());
  }

  const value = Money.fromDecimalString(input.value, asset.currencyCode);

  const [row] = await db
    .insert(assetValuations)
    .values({
      assetId,
      userId,
      valuationDate: input.valuationDate,
      value: value.toDecimalString(),
      currencyCode: asset.currencyCode,
      source: input.source,
      notes: input.notes ?? null,
    })
    .returning({ valuationId: assetValuations.valuationId });

  return ok(row);
}

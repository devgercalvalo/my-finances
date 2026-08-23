import { db } from "@/infrastructure/database/client";
import { assetValuations, assets } from "@/infrastructure/database/schema";
import { Money } from "@/shared/money/money";
import type { AssetType, ValuationSource } from "../domain/asset-type";

export type CreateAssetInput = {
  name: string;
  assetType: AssetType;
  currencyCode: string;
  description?: string | null;
  acquisitionDate?: string | null;
  acquisitionValue?: string | null;
  initialValue: string;
  initialValuationDate: string;
};

/**
 * Registra un activo junto con su primera valuación
 * (docs/03-features/assets.md, caso de uso "Registrar activo"; RN-AST-001).
 * El valor vigente nunca se guarda como columna editable: siempre se
 * deriva de `asset_valuations` (ver `list-assets.ts`).
 */
export async function createAsset(
  userId: string,
  input: CreateAssetInput,
): Promise<{ assetId: string }> {
  const initialValue = Money.fromDecimalString(input.initialValue, input.currencyCode);
  const acquisitionValue = input.acquisitionValue
    ? Money.fromDecimalString(input.acquisitionValue, input.currencyCode)
    : null;

  const assetId = await db.transaction(async (tx) => {
    const [row] = await tx
      .insert(assets)
      .values({
        userId,
        name: input.name,
        assetType: input.assetType,
        description: input.description ?? null,
        currencyCode: input.currencyCode,
        acquisitionDate: input.acquisitionDate ?? null,
        acquisitionValue: acquisitionValue?.toDecimalString() ?? null,
      })
      .returning({ assetId: assets.assetId });

    const source: ValuationSource = "MANUAL";
    await tx.insert(assetValuations).values({
      assetId: row.assetId,
      userId,
      valuationDate: input.initialValuationDate,
      value: initialValue.toDecimalString(),
      currencyCode: input.currencyCode,
      source,
    });

    return row.assetId;
  });

  return { assetId };
}

import { db } from "@/infrastructure/database/client";
import {
  assetLiabilities,
  liabilities,
  liabilityBalanceHistory,
} from "@/infrastructure/database/schema";
import { getAssetDetail, AssetNotFoundError } from "@/modules/wealth/assets";
import { err, ok, type Result } from "@/shared/domain/result";
import { Money } from "@/shared/money/money";
import type { LiabilityType } from "../domain/liability-type";

export type CreateLiabilityInput = {
  name: string;
  liabilityType: LiabilityType;
  currencyCode: string;
  description?: string | null;
  originalAmount?: string | null;
  contractedOn?: string | null;
  estimatedPayoffDate?: string | null;
  initialBalance: string;
  initialBalanceDate: string;
  relatedAssetId?: string | null;
};

/**
 * Registra un pasivo junto con su primer registro de saldo
 * (docs/03-features/liabilities.md, caso de uso "Registrar pasivo";
 * RN-LIA-001/002). El saldo vigente nunca se guarda como columna
 * editable: siempre se deriva de `liability_balance_history`.
 */
export async function createLiability(
  userId: string,
  input: CreateLiabilityInput,
): Promise<Result<{ liabilityId: string }, AssetNotFoundError>> {
  if (input.relatedAssetId) {
    const asset = await getAssetDetail(userId, input.relatedAssetId);
    if (!asset) {
      return err(new AssetNotFoundError());
    }
  }

  const initialBalance = Money.fromDecimalString(
    input.initialBalance,
    input.currencyCode,
  );
  const originalAmount = input.originalAmount
    ? Money.fromDecimalString(input.originalAmount, input.currencyCode)
    : null;

  const liabilityId = await db.transaction(async (tx) => {
    const [row] = await tx
      .insert(liabilities)
      .values({
        userId,
        name: input.name,
        liabilityType: input.liabilityType,
        description: input.description ?? null,
        originalAmount: originalAmount?.toDecimalString() ?? null,
        currencyCode: input.currencyCode,
        contractedOn: input.contractedOn ?? null,
        estimatedPayoffDate: input.estimatedPayoffDate ?? null,
      })
      .returning({ liabilityId: liabilities.liabilityId });

    await tx.insert(liabilityBalanceHistory).values({
      liabilityId: row.liabilityId,
      userId,
      balanceDate: input.initialBalanceDate,
      outstandingBalance: initialBalance.toDecimalString(),
      currencyCode: input.currencyCode,
      source: "MANUAL",
    });

    if (input.relatedAssetId) {
      await tx.insert(assetLiabilities).values({
        assetId: input.relatedAssetId,
        liabilityId: row.liabilityId,
      });
    }

    return row.liabilityId;
  });

  return ok({ liabilityId });
}

import { and, eq } from "drizzle-orm";
import { db } from "@/infrastructure/database/client";
import { liabilities, liabilityBalanceHistory } from "@/infrastructure/database/schema";
import { err, ok, type Result } from "@/shared/domain/result";
import { Money } from "@/shared/money/money";
import { LiabilityNotFoundError } from "../domain/liability-errors";
import type { BalanceSource } from "../domain/liability-type";

export type RegisterBalanceInput = {
  balanceDate: string;
  outstandingBalance: string;
  source: BalanceSource;
  notes?: string | null;
};

/**
 * Registra un nuevo saldo pendiente sin sobrescribir los anteriores
 * (RN-LIA-002/004; docs/04-api/liabilities.md, sección 7). Durante el
 * MVP esta actualización siempre es manual (LIA-003): nunca se deriva
 * automáticamente de un pago registrado en Money.
 */
export async function registerBalance(
  userId: string,
  liabilityId: string,
  input: RegisterBalanceInput,
): Promise<Result<{ liabilityBalanceId: string }, LiabilityNotFoundError>> {
  const [liability] = await db
    .select({
      liabilityId: liabilities.liabilityId,
      currencyCode: liabilities.currencyCode,
    })
    .from(liabilities)
    .where(and(eq(liabilities.liabilityId, liabilityId), eq(liabilities.userId, userId)));

  if (!liability) {
    return err(new LiabilityNotFoundError());
  }

  const outstandingBalance = Money.fromDecimalString(
    input.outstandingBalance,
    liability.currencyCode,
  );

  const [row] = await db
    .insert(liabilityBalanceHistory)
    .values({
      liabilityId,
      userId,
      balanceDate: input.balanceDate,
      outstandingBalance: outstandingBalance.toDecimalString(),
      currencyCode: liability.currencyCode,
      source: input.source,
      notes: input.notes ?? null,
    })
    .returning({ liabilityBalanceId: liabilityBalanceHistory.liabilityBalanceId });

  return ok(row);
}

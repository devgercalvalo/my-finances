import { eq } from "drizzle-orm";
import {
  financialMovements,
  financialTransactions,
} from "@/infrastructure/database/schema";
import type { Money } from "@/shared/money/money";
import type { TransactionType } from "../../domain/transaction-type";
import type { Tx } from "./tx";

export type MovementInput = {
  accountId: string;
  amount: Money;
};

export type PersistTransactionInput = {
  userId: string;
  transactionType: TransactionType;
  categoryId: string | null;
  description: string;
  operationDate: string;
  reversedTransactionId?: string | null;
  notes?: string | null;
  movements: MovementInput[];
};

/**
 * Crea una Transaction junto con todos sus Movement dentro de la misma
 * transacción de PostgreSQL, y los confirma de inmediato (ADR-002,
 * sección 14 — durante el MVP la captura manual confirma en el acto;
 * PENDING queda como paso transitorio dentro de la misma operación
 * atómica, no como una bandeja de aprobación — docs/03-features/
 * transactions.md, sección 14).
 *
 * Nunca se invoca fuera de un caso de uso de este módulo (ADR-002,
 * sección 26: "los movimientos no podrán crearse directamente desde la
 * interfaz ni desde otro contexto").
 */
export async function persistConfirmedTransaction(
  tx: Tx,
  input: PersistTransactionInput,
): Promise<string> {
  const [transactionRow] = await tx
    .insert(financialTransactions)
    .values({
      userId: input.userId,
      categoryId: input.categoryId,
      transactionType: input.transactionType,
      description: input.description,
      notes: input.notes ?? null,
      operationDate: input.operationDate,
      status: "PENDING",
      reversedTransactionId: input.reversedTransactionId ?? null,
    })
    .returning({ transactionId: financialTransactions.transactionId });

  const transactionId = transactionRow.transactionId;

  await tx.insert(financialMovements).values(
    input.movements.map((movement) => ({
      transactionId,
      accountId: movement.accountId,
      userId: input.userId,
      amount: movement.amount.toDecimalString(),
      currencyCode: movement.amount.currency,
      status: "PENDING" as const,
    })),
  );

  await tx
    .update(financialMovements)
    .set({ status: "CONFIRMED" })
    .where(eq(financialMovements.transactionId, transactionId));

  await tx
    .update(financialTransactions)
    .set({ status: "CONFIRMED", confirmedAt: new Date() })
    .where(eq(financialTransactions.transactionId, transactionId));

  return transactionId;
}

import { and, eq } from "drizzle-orm";
import { db } from "@/infrastructure/database/client";
import {
  financialMovements,
  financialTransactions,
} from "@/infrastructure/database/schema";
import { Money } from "@/shared/money/money";
import { err, ok, type Result } from "@/shared/domain/result";
import { DomainError } from "@/shared/errors/domain-error";
import {
  TransactionAlreadyReversedError,
  TransactionNotConfirmedError,
  TransactionNotFoundError,
} from "../domain/transaction-errors";
import { persistConfirmedTransaction } from "./support/persist-transaction";

export type ReverseTransactionResult = {
  reversalTransactionId: string;
  originalTransactionId: string;
};

function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

/**
 * Revierte una transacción confirmada: crea una nueva Transaction REVERSAL
 * con movimientos opuestos (mismo monto absoluto, signo invertido, mismas
 * cuentas — RN-TXN-012) y marca la original como REVERSED (RN-TXN-011).
 *
 * No es una edición: es una transacción nueva (docs/03-features/
 * transactions.md, sección 12; CA-TXN-006).
 */
export async function reverseTransaction(
  userId: string,
  transactionId: string,
  reason?: string | null,
): Promise<Result<ReverseTransactionResult, DomainError>> {
  try {
    const result = await db.transaction(async (tx) => {
      const [original] = await tx
        .select({
          transactionId: financialTransactions.transactionId,
          description: financialTransactions.description,
          status: financialTransactions.status,
        })
        .from(financialTransactions)
        .where(
          and(
            eq(financialTransactions.transactionId, transactionId),
            eq(financialTransactions.userId, userId),
          ),
        );

      if (!original) {
        throw new TransactionNotFoundError();
      }

      if (original.status === "REVERSED") {
        throw new TransactionAlreadyReversedError();
      }

      if (original.status !== "CONFIRMED") {
        throw new TransactionNotConfirmedError();
      }

      const originalMovements = await tx
        .select({
          accountId: financialMovements.accountId,
          amount: financialMovements.amount,
          currencyCode: financialMovements.currencyCode,
        })
        .from(financialMovements)
        .where(
          and(
            eq(financialMovements.transactionId, original.transactionId),
            eq(financialMovements.status, "CONFIRMED"),
          ),
        );

      const reversalTransactionId = await persistConfirmedTransaction(tx, {
        userId,
        transactionType: "REVERSAL",
        categoryId: null,
        description: `Reversa: ${original.description}`,
        operationDate: todayIsoDate(),
        notes: reason?.trim() ? reason.trim() : null,
        reversedTransactionId: original.transactionId,
        movements: originalMovements.map((movement) => ({
          accountId: movement.accountId,
          amount: Money.fromDecimalString(
            movement.amount,
            movement.currencyCode,
          ).negate(),
        })),
      });

      await tx
        .update(financialTransactions)
        .set({ status: "REVERSED", reversedAt: new Date() })
        .where(eq(financialTransactions.transactionId, original.transactionId));

      return { reversalTransactionId, originalTransactionId: original.transactionId };
    });

    return ok(result);
  } catch (error) {
    if (error instanceof DomainError) {
      return err(error);
    }
    throw error;
  }
}

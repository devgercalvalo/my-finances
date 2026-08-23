import { and, eq, sql } from "drizzle-orm";
import { db } from "@/infrastructure/database/client";
import { financialGoals, goalContributions } from "@/infrastructure/database/schema";
import { getTransactionDetail } from "@/modules/money/transactions";
import { err, ok, type Result } from "@/shared/domain/result";
import { Money } from "@/shared/money/money";
import {
  AmountExceedsTransactionError,
  GoalCurrencyMismatchError,
  GoalNotFoundError,
  GoalTransactionNotFoundError,
} from "../domain/goal-errors";

export type RegisterContributionInput = {
  transactionId: string;
  amount: string;
  contributionDate: string;
};

export type RegisterContributionError =
  | GoalNotFoundError
  | GoalTransactionNotFoundError
  | AmountExceedsTransactionError
  | GoalCurrencyMismatchError;

/**
 * Vincula una transacción real como aportación a una meta (RN-GOL-005;
 * docs/03-features/goals.md, caso de uso "Registrar aportación"). El
 * "monto disponible" de una transacción se interpreta como la suma de
 * sus movimientos positivos (la magnitud que efectivamente representa
 * dinero recibido/disponible): para un INCOME o un ADJUSTMENT positivo es
 * el monto completo; para una TRANSFER o un CREDIT_CARD_PAYMENT, el lado
 * que incrementa una cuenta. Esta interpretación no está fijada
 * literalmente en los docs (que solo dicen "monto financiero aplicable")
 * y podría ajustarse si el usuario lo pide.
 */
export async function registerContribution(
  userId: string,
  goalId: string,
  input: RegisterContributionInput,
): Promise<Result<{ contributionId: string }, RegisterContributionError>> {
  const [goal] = await db
    .select({ goalId: financialGoals.goalId, currencyCode: financialGoals.currencyCode })
    .from(financialGoals)
    .where(and(eq(financialGoals.goalId, goalId), eq(financialGoals.userId, userId)));

  if (!goal) {
    return err(new GoalNotFoundError());
  }

  const transaction = await getTransactionDetail(userId, input.transactionId);
  if (!transaction || transaction.status !== "CONFIRMED") {
    return err(new GoalTransactionNotFoundError());
  }

  const positiveMovements = transaction.movements.filter(
    (movement) => Number(movement.amount) > 0,
  );

  if (positiveMovements.length === 0) {
    return err(new AmountExceedsTransactionError());
  }

  const movementCurrency = positiveMovements[0].currencyCode;
  if (movementCurrency !== goal.currencyCode) {
    return err(new GoalCurrencyMismatchError());
  }

  const availableAmount = positiveMovements.reduce(
    (total, movement) =>
      total.add(Money.fromDecimalString(movement.amount, movementCurrency)),
    Money.zero(movementCurrency),
  );

  const [{ allocated }] = await db
    .select({
      allocated: sql<string>`coalesce(sum(${goalContributions.amount}), 0)`,
    })
    .from(goalContributions)
    .where(eq(goalContributions.transactionId, input.transactionId));

  const alreadyAllocated = Money.fromDecimalString(allocated, movementCurrency);
  const contributionAmount = Money.fromDecimalString(input.amount, movementCurrency);

  if (alreadyAllocated.add(contributionAmount).subtract(availableAmount).isPositive()) {
    return err(new AmountExceedsTransactionError());
  }

  const [row] = await db
    .insert(goalContributions)
    .values({
      goalId,
      userId,
      transactionId: input.transactionId,
      amount: contributionAmount.toDecimalString(),
      currencyCode: goal.currencyCode,
      contributionDate: input.contributionDate,
    })
    .returning({ contributionId: goalContributions.contributionId });

  return ok(row);
}

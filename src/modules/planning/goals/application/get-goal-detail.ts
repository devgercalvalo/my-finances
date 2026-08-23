import { and, desc, eq } from "drizzle-orm";
import { db } from "@/infrastructure/database/client";
import { financialGoals, goalContributions } from "@/infrastructure/database/schema";
import { getTransactionDetail } from "@/modules/money/transactions";
import { Money } from "@/shared/money/money";
import type { GoalListItem } from "./list-goals";

export type GoalContributionItem = {
  contributionId: string;
  transactionId: string;
  /** `null` en el caso improbable de que la transacción ya no exista (no debería ocurrir por RESTRICT). */
  transactionDescription: string | null;
  amount: string;
  currencyCode: string;
  contributionDate: string;
};

export type GoalDetail = GoalListItem & {
  description: string | null;
  contributions: GoalContributionItem[];
};

/**
 * Devuelve el detalle de una meta con su progreso y sus aportaciones
 * (docs/05-ui/goals.md, sección 5). `null` si no existe o es ajena
 * (RN-GOL-010).
 */
export async function getGoalDetail(
  userId: string,
  goalId: string,
): Promise<GoalDetail | null> {
  const [goal] = await db
    .select()
    .from(financialGoals)
    .where(and(eq(financialGoals.goalId, goalId), eq(financialGoals.userId, userId)));

  if (!goal) {
    return null;
  }

  const contributionRows = await db
    .select()
    .from(goalContributions)
    .where(eq(goalContributions.goalId, goalId))
    .orderBy(desc(goalContributions.contributionDate), desc(goalContributions.createdAt));

  // Goals solo lee Transactions mediante contratos públicos de Money
  // (docs/03-features/goals.md, sección 21), nunca uniendo directamente
  // sus tablas.
  const contributions: GoalContributionItem[] = await Promise.all(
    contributionRows.map(async (row) => {
      const transaction = await getTransactionDetail(userId, row.transactionId);
      return {
        contributionId: row.contributionId,
        transactionId: row.transactionId,
        transactionDescription: transaction?.description ?? null,
        amount: row.amount,
        currencyCode: row.currencyCode,
        contributionDate: row.contributionDate,
      };
    }),
  );

  const targetAmount = Money.fromDecimalString(goal.targetAmount, goal.currencyCode);
  const accumulated = contributionRows.reduce(
    (total, row) => total.add(Money.fromDecimalString(row.amount, goal.currencyCode)),
    Money.zero(goal.currencyCode),
  );
  const remaining = targetAmount.subtract(accumulated);
  const targetAmountNumber = Number(targetAmount.toDecimalString());
  const progressPercentage =
    targetAmountNumber > 0
      ? Math.round((Number(accumulated.toDecimalString()) / targetAmountNumber) * 1000) /
        10
      : 0;

  return {
    goalId: goal.goalId,
    name: goal.name,
    description: goal.description,
    goalType: goal.goalType,
    targetAmount: goal.targetAmount,
    currencyCode: goal.currencyCode,
    targetDate: goal.targetDate,
    priority: goal.priority,
    status: goal.status,
    accumulatedAmount: accumulated.toDecimalString(),
    remainingAmount: remaining.toDecimalString(),
    progressPercentage,
    daysRemaining: daysBetween(new Date(), goal.targetDate),
    contributions,
  };
}

function daysBetween(today: Date, isoDate: string): number {
  const target = new Date(`${isoDate}T00:00:00`);
  const todayMidnight = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const diffMs = target.getTime() - todayMidnight.getTime();
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
}

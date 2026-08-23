import { and, asc, eq, sql } from "drizzle-orm";
import { db } from "@/infrastructure/database/client";
import { financialGoals, goalContributions } from "@/infrastructure/database/schema";
import { Money } from "@/shared/money/money";

export type GoalListItem = {
  goalId: string;
  name: string;
  goalType: string;
  targetAmount: string;
  currencyCode: string;
  targetDate: string;
  priority: string;
  status: string;
  accumulatedAmount: string;
  remainingAmount: string;
  progressPercentage: number;
  /** Días hasta `targetDate`; negativo si ya pasó. */
  daysRemaining: number;
};

export type ListGoalsFilters = {
  status?: string;
};

/**
 * Lista las metas del usuario con su progreso ya calculado (RN-GOL-004;
 * docs/04-api/goals.md, sección 3). El acumulado nunca se lee de una
 * columna: siempre se agrega desde `goal_contributions`.
 */
export async function listGoals(
  userId: string,
  filters: ListGoalsFilters = {},
): Promise<GoalListItem[]> {
  const conditions = [eq(financialGoals.userId, userId)];
  if (filters.status) {
    conditions.push(eq(financialGoals.status, filters.status));
  }

  const rows = await db
    .select({
      goalId: financialGoals.goalId,
      name: financialGoals.name,
      goalType: financialGoals.goalType,
      targetAmount: financialGoals.targetAmount,
      currencyCode: financialGoals.currencyCode,
      targetDate: financialGoals.targetDate,
      priority: financialGoals.priority,
      status: financialGoals.status,
      accumulatedAmount: sql<string>`coalesce(sum(${goalContributions.amount}), 0)`,
    })
    .from(financialGoals)
    .leftJoin(goalContributions, eq(goalContributions.goalId, financialGoals.goalId))
    .where(and(...conditions))
    .groupBy(financialGoals.goalId)
    .orderBy(
      sql`CASE ${financialGoals.priority}
        WHEN 'CRITICAL' THEN 0 WHEN 'HIGH' THEN 1 WHEN 'MEDIUM' THEN 2 ELSE 3 END`,
      asc(financialGoals.targetDate),
    );

  const today = new Date();

  return rows.map((row) => {
    const targetAmount = Money.fromDecimalString(row.targetAmount, row.currencyCode);
    const accumulated = Money.fromDecimalString(row.accumulatedAmount, row.currencyCode);
    const remaining = targetAmount.subtract(accumulated);
    const targetAmountNumber = Number(targetAmount.toDecimalString());
    const progressPercentage =
      targetAmountNumber > 0
        ? Math.round(
            (Number(accumulated.toDecimalString()) / targetAmountNumber) * 1000,
          ) / 10
        : 0;

    return {
      goalId: row.goalId,
      name: row.name,
      goalType: row.goalType,
      targetAmount: row.targetAmount,
      currencyCode: row.currencyCode,
      targetDate: row.targetDate,
      priority: row.priority,
      status: row.status,
      accumulatedAmount: accumulated.toDecimalString(),
      remainingAmount: remaining.toDecimalString(),
      progressPercentage,
      daysRemaining: daysBetween(today, row.targetDate),
    };
  });
}

function daysBetween(today: Date, isoDate: string): number {
  const target = new Date(`${isoDate}T00:00:00`);
  const todayMidnight = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const diffMs = target.getTime() - todayMidnight.getTime();
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
}

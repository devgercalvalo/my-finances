import { and, eq } from "drizzle-orm";
import { db } from "@/infrastructure/database/client";
import { financialGoals } from "@/infrastructure/database/schema";
import { err, ok, type Result } from "@/shared/domain/result";
import { Money } from "@/shared/money/money";
import { GoalNotFoundError } from "../domain/goal-errors";
import type { GoalPriority } from "../domain/goal-type";

export type UpdateGoalInput = {
  name?: string;
  description?: string | null;
  targetAmount?: string;
  targetDate?: string;
  priority?: GoalPriority;
};

/**
 * Edita nombre, descripción, monto objetivo, fecha objetivo o prioridad
 * (docs/04-api/goals.md, sección 5). No permite cambiar `goalType` ni
 * `currencyCode` (no están en la lista de campos editables de
 * docs/03-features/goals.md, sección 10) y nunca modifica aportaciones
 * ya registradas.
 */
export async function updateGoal(
  userId: string,
  goalId: string,
  input: UpdateGoalInput,
): Promise<Result<true, GoalNotFoundError>> {
  const [existing] = await db
    .select({ goalId: financialGoals.goalId, currencyCode: financialGoals.currencyCode })
    .from(financialGoals)
    .where(and(eq(financialGoals.goalId, goalId), eq(financialGoals.userId, userId)));

  if (!existing) {
    return err(new GoalNotFoundError());
  }

  const updates: Record<string, unknown> = { updatedAt: new Date() };
  if (input.name !== undefined) updates.name = input.name;
  if (input.description !== undefined) updates.description = input.description;
  if (input.targetAmount !== undefined) {
    updates.targetAmount = Money.fromDecimalString(
      input.targetAmount,
      existing.currencyCode,
    ).toDecimalString();
  }
  if (input.targetDate !== undefined) updates.targetDate = input.targetDate;
  if (input.priority !== undefined) updates.priority = input.priority;

  await db.update(financialGoals).set(updates).where(eq(financialGoals.goalId, goalId));

  return ok(true);
}

import { db } from "@/infrastructure/database/client";
import { financialGoals } from "@/infrastructure/database/schema";
import { Money } from "@/shared/money/money";
import {
  DEFAULT_GOAL_CURRENCY,
  DEFAULT_GOAL_PRIORITY,
  DEFAULT_GOAL_TYPE,
  type GoalPriority,
  type GoalType,
} from "../domain/goal-type";

export type CreateGoalInput = {
  name: string;
  description?: string | null;
  goalType?: GoalType;
  targetAmount: string;
  targetDate: string;
  priority?: GoalPriority;
};

/**
 * Crea una meta financiera (docs/03-features/goals.md, caso de uso
 * "Crear meta"; RN-GOL-001/002/003). Se guarda con progreso en $0: el
 * acumulado nunca se captura, siempre se deriva de las aportaciones
 * (RN-GOL-004, ver `list-goals.ts`).
 */
export async function createGoal(
  userId: string,
  input: CreateGoalInput,
): Promise<{ goalId: string }> {
  const targetAmount = Money.fromDecimalString(input.targetAmount, DEFAULT_GOAL_CURRENCY);

  const [row] = await db
    .insert(financialGoals)
    .values({
      userId,
      name: input.name,
      description: input.description ?? null,
      goalType: input.goalType ?? DEFAULT_GOAL_TYPE,
      targetAmount: targetAmount.toDecimalString(),
      currencyCode: DEFAULT_GOAL_CURRENCY,
      targetDate: input.targetDate,
      priority: input.priority ?? DEFAULT_GOAL_PRIORITY,
    })
    .returning({ goalId: financialGoals.goalId });

  return row;
}

import { and, eq } from "drizzle-orm";
import { db } from "@/infrastructure/database/client";
import { financialGoals } from "@/infrastructure/database/schema";
import { err, ok, type Result } from "@/shared/domain/result";
import { GoalNotFoundError } from "../domain/goal-errors";

/**
 * Marca una meta como completada (docs/04-api/goals.md, sección 9). Puede
 * invocarse manualmente aunque el acumulado no haya llegado al 100%, o
 * automáticamente cuando sí lo alcanza (ver `register-contribution.ts`
 * y la acción de presentación correspondiente).
 */
export async function completeGoal(
  userId: string,
  goalId: string,
): Promise<Result<true, GoalNotFoundError>> {
  const [row] = await db
    .update(financialGoals)
    .set({ status: "COMPLETED", completedAt: new Date(), updatedAt: new Date() })
    .where(and(eq(financialGoals.goalId, goalId), eq(financialGoals.userId, userId)))
    .returning({ goalId: financialGoals.goalId });

  if (!row) {
    return err(new GoalNotFoundError());
  }

  return ok(true);
}

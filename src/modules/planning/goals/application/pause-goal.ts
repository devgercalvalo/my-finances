import { and, eq } from "drizzle-orm";
import { db } from "@/infrastructure/database/client";
import { financialGoals } from "@/infrastructure/database/schema";
import { err, ok, type Result } from "@/shared/domain/result";
import { GoalNotFoundError } from "../domain/goal-errors";

/**
 * Pausa una meta: deja de mostrarse entre las activas del Dashboard
 * (RN-GOL-009) sin perder su información ni sus aportaciones.
 */
export async function pauseGoal(
  userId: string,
  goalId: string,
): Promise<Result<true, GoalNotFoundError>> {
  const [row] = await db
    .update(financialGoals)
    .set({ status: "PAUSED", updatedAt: new Date() })
    .where(and(eq(financialGoals.goalId, goalId), eq(financialGoals.userId, userId)))
    .returning({ goalId: financialGoals.goalId });

  if (!row) {
    return err(new GoalNotFoundError());
  }

  return ok(true);
}

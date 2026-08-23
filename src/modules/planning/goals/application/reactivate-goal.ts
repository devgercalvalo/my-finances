import { and, eq } from "drizzle-orm";
import { db } from "@/infrastructure/database/client";
import { financialGoals } from "@/infrastructure/database/schema";
import { err, ok, type Result } from "@/shared/domain/result";
import { GoalNotFoundError } from "../domain/goal-errors";

/**
 * Reactiva una meta pausada (docs/03-features/goals.md, caso de uso
 * "Reactivar meta"). Limpia `completedAt`/`cancelledAt` para mantener
 * consistencia con una meta que vuelve a estar en seguimiento activo.
 */
export async function reactivateGoal(
  userId: string,
  goalId: string,
): Promise<Result<true, GoalNotFoundError>> {
  const [row] = await db
    .update(financialGoals)
    .set({
      status: "ACTIVE",
      completedAt: null,
      cancelledAt: null,
      updatedAt: new Date(),
    })
    .where(and(eq(financialGoals.goalId, goalId), eq(financialGoals.userId, userId)))
    .returning({ goalId: financialGoals.goalId });

  if (!row) {
    return err(new GoalNotFoundError());
  }

  return ok(true);
}

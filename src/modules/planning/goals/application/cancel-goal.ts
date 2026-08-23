import { and, eq } from "drizzle-orm";
import { db } from "@/infrastructure/database/client";
import { financialGoals } from "@/infrastructure/database/schema";
import { err, ok, type Result } from "@/shared/domain/result";
import { GoalNotFoundError } from "../domain/goal-errors";

/**
 * Cancela una meta, conservando su historial de aportaciones (RN-GOL-008).
 */
export async function cancelGoal(
  userId: string,
  goalId: string,
): Promise<Result<true, GoalNotFoundError>> {
  const [row] = await db
    .update(financialGoals)
    .set({ status: "CANCELLED", cancelledAt: new Date(), updatedAt: new Date() })
    .where(and(eq(financialGoals.goalId, goalId), eq(financialGoals.userId, userId)))
    .returning({ goalId: financialGoals.goalId });

  if (!row) {
    return err(new GoalNotFoundError());
  }

  return ok(true);
}

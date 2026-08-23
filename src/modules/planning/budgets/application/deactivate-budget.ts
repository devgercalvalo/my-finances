import { and, eq } from "drizzle-orm";
import { db } from "@/infrastructure/database/client";
import { budgets } from "@/infrastructure/database/schema";
import { err, ok, type Result } from "@/shared/domain/result";
import { BudgetNotFoundError } from "../domain/budget-errors";

/**
 * Desactiva un presupuesto: deja de calcular alertas para nuevas
 * transacciones, conservando su historial (docs/03-features/budgets.md,
 * caso de uso "Desactivar presupuesto"; RN-BUD-006/008). Idempotente: si
 * ya estaba INACTIVE, no es un error.
 */
export async function deactivateBudget(
  userId: string,
  budgetId: string,
): Promise<Result<true, BudgetNotFoundError>> {
  const [row] = await db
    .update(budgets)
    .set({ status: "INACTIVE", updatedAt: new Date() })
    .where(and(eq(budgets.budgetId, budgetId), eq(budgets.userId, userId)))
    .returning({ budgetId: budgets.budgetId });

  if (!row) {
    return err(new BudgetNotFoundError());
  }

  return ok(true);
}

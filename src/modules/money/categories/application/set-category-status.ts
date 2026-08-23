import { and, eq } from "drizzle-orm";
import { db } from "@/infrastructure/database/client";
import { financialCategories } from "@/infrastructure/database/schema";
import { err, ok, type Result } from "@/shared/domain/result";
import { CategoryNotFoundError } from "../domain/category-errors";

/**
 * Desactiva o reactiva una categoría (RN-CAT-007/RN-CAT-008): nunca se
 * elimina físicamente, solo deja de aceptar nuevas transacciones. El
 * historial de transacciones ya clasificadas conserva la referencia.
 */
export async function setCategoryStatus(
  userId: string,
  categoryId: string,
  status: "ACTIVE" | "INACTIVE",
): Promise<Result<true, CategoryNotFoundError>> {
  const [row] = await db
    .update(financialCategories)
    .set({ status, updatedAt: new Date() })
    .where(
      and(
        eq(financialCategories.categoryId, categoryId),
        eq(financialCategories.userId, userId),
      ),
    )
    .returning({ categoryId: financialCategories.categoryId });

  if (!row) {
    return err(new CategoryNotFoundError());
  }

  return ok(true);
}

import { and, eq } from "drizzle-orm";
import { db } from "@/infrastructure/database/client";
import { financialCategories } from "@/infrastructure/database/schema";

/**
 * Actualiza el orden de visualización de un conjunto de categorías del
 * mismo nivel (docs/04-api/categories.md, sección 8). El orden del
 * arreglo determina el nuevo `displayOrder`.
 *
 * Categorías que no pertenezcan al usuario simplemente no se actualizan
 * (la condición `userId` filtra cada UPDATE individual).
 */
export async function reorderCategories(
  userId: string,
  categoryIds: string[],
): Promise<void> {
  await db.transaction(async (tx) => {
    for (const [index, categoryId] of categoryIds.entries()) {
      await tx
        .update(financialCategories)
        .set({ displayOrder: index, updatedAt: new Date() })
        .where(
          and(
            eq(financialCategories.categoryId, categoryId),
            eq(financialCategories.userId, userId),
          ),
        );
    }
  });
}

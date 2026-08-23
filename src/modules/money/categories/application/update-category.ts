import { and, eq } from "drizzle-orm";
import { db } from "@/infrastructure/database/client";
import { financialCategories } from "@/infrastructure/database/schema";
import { err, ok, type Result } from "@/shared/domain/result";
import { isUniqueViolation } from "@/shared/errors/postgres-error";
import {
  CategoryNotFoundError,
  DuplicateCategoryNameError,
} from "../domain/category-errors";

export type UpdateCategoryInput = {
  name?: string;
  icon?: string | null;
  color?: string | null;
};

/**
 * Edita nombre/ícono/color (docs/03-features/categories.md, caso de uso
 * "Editar categoría"). El tipo (`categoryType`) nunca se acepta aquí: no
 * hay flujo para cambiarlo una vez creada la categoría.
 */
export async function updateCategory(
  userId: string,
  categoryId: string,
  input: UpdateCategoryInput,
): Promise<Result<true, CategoryNotFoundError | DuplicateCategoryNameError>> {
  try {
    const [row] = await db
      .update(financialCategories)
      .set({ ...input, updatedAt: new Date() })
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
  } catch (error) {
    if (isUniqueViolation(error)) {
      return err(new DuplicateCategoryNameError());
    }
    throw error;
  }
}

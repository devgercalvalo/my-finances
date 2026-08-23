import { and, eq } from "drizzle-orm";
import { db } from "@/infrastructure/database/client";
import { financialCategories } from "@/infrastructure/database/schema";
import { err, ok, type Result } from "@/shared/domain/result";
import { isUniqueViolation } from "@/shared/errors/postgres-error";
import {
  DuplicateCategoryNameError,
  MaxDepthExceededError,
  ParentNotFoundError,
  ParentTypeMismatchError,
} from "../domain/category-errors";
import type { CategoryType } from "../domain/category-type";

export type CreateCategoryInput = {
  name: string;
  categoryType: CategoryType;
  parentCategoryId?: string | null;
  icon?: string | null;
  color?: string | null;
};

type CreateCategoryError =
  | ParentNotFoundError
  | ParentTypeMismatchError
  | MaxDepthExceededError
  | DuplicateCategoryNameError;

/**
 * Crea una categoría raíz o una subcategoría
 * (docs/03-features/categories.md, casos de uso "Crear categoría raíz" /
 * "Crear subcategoría").
 */
export async function createCategory(
  userId: string,
  input: CreateCategoryInput,
): Promise<Result<{ categoryId: string }, CreateCategoryError>> {
  if (input.parentCategoryId) {
    const [parent] = await db
      .select({
        categoryType: financialCategories.categoryType,
        parentCategoryId: financialCategories.parentCategoryId,
      })
      .from(financialCategories)
      .where(
        and(
          eq(financialCategories.categoryId, input.parentCategoryId),
          eq(financialCategories.userId, userId),
        ),
      );

    if (!parent) {
      return err(new ParentNotFoundError());
    }
    if (parent.categoryType !== input.categoryType) {
      return err(new ParentTypeMismatchError());
    }
    // RN-CAT-004: la categoría padre no puede ser, a su vez, una subcategoría.
    if (parent.parentCategoryId) {
      return err(new MaxDepthExceededError());
    }
  }

  try {
    const [row] = await db
      .insert(financialCategories)
      .values({
        userId,
        name: input.name,
        categoryType: input.categoryType,
        parentCategoryId: input.parentCategoryId ?? null,
        icon: input.icon ?? null,
        color: input.color ?? null,
      })
      .returning({ categoryId: financialCategories.categoryId });

    return ok(row);
  } catch (error) {
    if (isUniqueViolation(error)) {
      return err(new DuplicateCategoryNameError());
    }
    throw error;
  }
}

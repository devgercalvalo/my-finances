import { getCategory, CategoryNotFoundError } from "@/modules/money/categories";
import { err, ok, type Result } from "@/shared/domain/result";
import {
  BudgetCategoryTypeMismatchError,
  NoCategoriesError,
} from "../../domain/budget-errors";

/**
 * RN-BUD-002/docs/04-api/budgets.md (sección 4): al menos una categoría,
 * todas existentes, propiedad del usuario y de tipo EXPENSE. No valida
 * que estén ACTIVE — un presupuesto puede seguir referenciando una
 * categoría desactivada (docs/03-features/budgets.md, sección 15).
 */
export async function assertExpenseCategories(
  userId: string,
  categoryIds: string[],
): Promise<
  Result<
    string[],
    CategoryNotFoundError | BudgetCategoryTypeMismatchError | NoCategoriesError
  >
> {
  if (categoryIds.length === 0) {
    return err(new NoCategoriesError());
  }

  const uniqueIds = Array.from(new Set(categoryIds));

  for (const categoryId of uniqueIds) {
    const category = await getCategory(userId, categoryId);

    if (!category) {
      return err(new CategoryNotFoundError());
    }
    if (category.categoryType !== "EXPENSE") {
      return err(new BudgetCategoryTypeMismatchError());
    }
  }

  return ok(uniqueIds);
}

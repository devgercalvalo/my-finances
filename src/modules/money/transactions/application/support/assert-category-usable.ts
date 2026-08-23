import { and, eq } from "drizzle-orm";
import { db } from "@/infrastructure/database/client";
import { financialCategories } from "@/infrastructure/database/schema";
import { err, ok, type Result } from "@/shared/domain/result";
import { CategoryNotFoundError } from "@/modules/money/categories";
import {
  CategoryNotActiveError,
  CategoryTypeMismatchError,
} from "../../domain/transaction-errors";

export type UsableCategory = {
  categoryId: string;
};

/**
 * docs/03-features/transactions.md, sección 13: cuando se proporciona una
 * categoría, debe pertenecer al usuario, estar ACTIVE y compartir tipo
 * (INCOME/EXPENSE) con la transacción.
 */
export async function assertCategoryUsable(
  userId: string,
  categoryId: string,
  expectedType: "INCOME" | "EXPENSE",
): Promise<
  Result<
    UsableCategory,
    CategoryNotFoundError | CategoryNotActiveError | CategoryTypeMismatchError
  >
> {
  const [row] = await db
    .select({
      categoryId: financialCategories.categoryId,
      categoryType: financialCategories.categoryType,
      status: financialCategories.status,
    })
    .from(financialCategories)
    .where(
      and(
        eq(financialCategories.categoryId, categoryId),
        eq(financialCategories.userId, userId),
      ),
    );

  if (!row) {
    return err(new CategoryNotFoundError());
  }

  if (row.status !== "ACTIVE") {
    return err(new CategoryNotActiveError());
  }

  if (row.categoryType !== expectedType) {
    return err(new CategoryTypeMismatchError());
  }

  return ok({ categoryId: row.categoryId });
}

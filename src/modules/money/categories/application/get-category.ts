import { and, eq } from "drizzle-orm";
import { db } from "@/infrastructure/database/client";
import { financialCategories } from "@/infrastructure/database/schema";

export type CategoryDetail = {
  categoryId: string;
  name: string;
  categoryType: string;
  parentCategoryId: string | null;
  icon: string | null;
  color: string | null;
  status: string;
};

/** RN-CAT-011: solo visible para el usuario propietario. */
export async function getCategory(
  userId: string,
  categoryId: string,
): Promise<CategoryDetail | null> {
  const [row] = await db
    .select({
      categoryId: financialCategories.categoryId,
      name: financialCategories.name,
      categoryType: financialCategories.categoryType,
      parentCategoryId: financialCategories.parentCategoryId,
      icon: financialCategories.icon,
      color: financialCategories.color,
      status: financialCategories.status,
    })
    .from(financialCategories)
    .where(
      and(
        eq(financialCategories.categoryId, categoryId),
        eq(financialCategories.userId, userId),
      ),
    );

  return row ?? null;
}

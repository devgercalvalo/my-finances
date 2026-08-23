import { and, asc, eq } from "drizzle-orm";
import { db } from "@/infrastructure/database/client";
import { financialCategories } from "@/infrastructure/database/schema";

export type CategoryTreeNode = {
  categoryId: string;
  name: string;
  categoryType: string;
  parentCategoryId: string | null;
  icon: string | null;
  color: string | null;
  displayOrder: number;
  status: string;
  children: CategoryTreeNode[];
};

export type ListCategoriesFilters = {
  categoryType?: string;
  status?: string;
};

/**
 * Devuelve el árbol de categorías del usuario, agrupado por padre
 * (docs/04-api/categories.md, sección 3). Con RN-CAT-004 (máximo 2
 * niveles), el árbol nunca baja de 2 niveles de profundidad.
 */
export async function listCategories(
  userId: string,
  filters: ListCategoriesFilters = {},
): Promise<CategoryTreeNode[]> {
  const conditions = [eq(financialCategories.userId, userId)];

  if (filters.categoryType) {
    conditions.push(eq(financialCategories.categoryType, filters.categoryType));
  }
  if (filters.status) {
    conditions.push(eq(financialCategories.status, filters.status));
  }

  const rows = await db
    .select({
      categoryId: financialCategories.categoryId,
      name: financialCategories.name,
      categoryType: financialCategories.categoryType,
      parentCategoryId: financialCategories.parentCategoryId,
      icon: financialCategories.icon,
      color: financialCategories.color,
      displayOrder: financialCategories.displayOrder,
      status: financialCategories.status,
    })
    .from(financialCategories)
    .where(and(...conditions))
    .orderBy(asc(financialCategories.displayOrder), asc(financialCategories.name));

  const byId = new Map<string, CategoryTreeNode>();
  for (const row of rows) {
    byId.set(row.categoryId, { ...row, children: [] });
  }

  const roots: CategoryTreeNode[] = [];
  for (const row of rows) {
    const node = byId.get(row.categoryId)!;
    const parent = row.parentCategoryId ? byId.get(row.parentCategoryId) : undefined;

    if (parent) {
      parent.children.push(node);
    } else {
      // Categoría raíz, o su padre quedó fuera por un filtro (por ejemplo,
      // status): se muestra igual en el nivel superior en vez de perderse.
      roots.push(node);
    }
  }

  return roots;
}

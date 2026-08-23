export const CATEGORY_TYPES = ["INCOME", "EXPENSE"] as const;
export type CategoryType = (typeof CATEGORY_TYPES)[number];

export const CATEGORY_TYPE_LABELS: Record<CategoryType, string> = {
  INCOME: "Ingresos",
  EXPENSE: "Gastos",
};

/**
 * RN-CAT-004 (docs/03-features/categories.md): durante el MVP la
 * jerarquía tiene como máximo dos niveles (categoría raíz + subcategoría).
 * Marcado como Draft en el propio documento — implementado tal cual está
 * documentado hasta que se confirme o ajuste.
 */
export const MAX_CATEGORY_DEPTH = 2;

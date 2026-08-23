import { and, asc, eq } from "drizzle-orm";
import { db } from "@/infrastructure/database/client";
import {
  categorizationRules,
  financialCategories,
} from "@/infrastructure/database/schema";

/**
 * Busca la primera regla (RN-CAT-RULE-002: la más antigua que coincide)
 * cuya categoría sea del tipo indicado y cuyo `matchText` aparezca
 * (sin distinguir mayúsculas/minúsculas) dentro de `description`.
 * Usada por Importación CSV cuando una fila no trae categoría.
 */
export async function suggestCategory(
  userId: string,
  description: string,
  transactionType: "INCOME" | "EXPENSE",
): Promise<string | null> {
  const rules = await db
    .select({
      matchText: categorizationRules.matchText,
      categoryId: categorizationRules.categoryId,
    })
    .from(categorizationRules)
    .innerJoin(
      financialCategories,
      eq(financialCategories.categoryId, categorizationRules.categoryId),
    )
    .where(
      and(
        eq(categorizationRules.userId, userId),
        eq(financialCategories.categoryType, transactionType),
      ),
    )
    .orderBy(asc(categorizationRules.createdAt));

  const normalizedDescription = description.toLowerCase();
  for (const rule of rules) {
    if (normalizedDescription.includes(rule.matchText.toLowerCase())) {
      return rule.categoryId;
    }
  }

  return null;
}

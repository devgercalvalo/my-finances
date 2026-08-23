import { asc, eq } from "drizzle-orm";
import { db } from "@/infrastructure/database/client";
import {
  categorizationRules,
  financialCategories,
} from "@/infrastructure/database/schema";

export type RuleListItem = {
  ruleId: string;
  matchText: string;
  categoryId: string;
  categoryName: string;
  categoryType: string;
  createdAt: string;
};

/** Lista las reglas del usuario, más antiguas primero (mismo orden que se usa para desempatar coincidencias, RN-CAT-RULE-002). */
export async function listRules(userId: string): Promise<RuleListItem[]> {
  const rows = await db
    .select({
      ruleId: categorizationRules.ruleId,
      matchText: categorizationRules.matchText,
      categoryId: categorizationRules.categoryId,
      categoryName: financialCategories.name,
      categoryType: financialCategories.categoryType,
      createdAt: categorizationRules.createdAt,
    })
    .from(categorizationRules)
    .innerJoin(
      financialCategories,
      eq(financialCategories.categoryId, categorizationRules.categoryId),
    )
    .where(eq(categorizationRules.userId, userId))
    .orderBy(asc(categorizationRules.createdAt));

  return rows.map((row) => ({
    ...row,
    createdAt: row.createdAt.toISOString(),
  }));
}

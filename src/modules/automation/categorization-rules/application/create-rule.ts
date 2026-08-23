import { db } from "@/infrastructure/database/client";
import { categorizationRules } from "@/infrastructure/database/schema";
import { getCategory, CategoryNotFoundError } from "@/modules/money/categories";
import { err, ok, type Result } from "@/shared/domain/result";

export type CreateRuleInput = {
  matchText: string;
  categoryId: string;
};

/**
 * Crea una regla de categorización (docs/03-features/categorization-rules.md,
 * RN-CAT-RULE-003: solo con categorías propias del usuario).
 */
export async function createRule(
  userId: string,
  input: CreateRuleInput,
): Promise<Result<{ ruleId: string }, CategoryNotFoundError>> {
  const category = await getCategory(userId, input.categoryId);
  if (!category) {
    return err(new CategoryNotFoundError());
  }

  const [row] = await db
    .insert(categorizationRules)
    .values({
      userId,
      matchText: input.matchText.trim(),
      categoryId: input.categoryId,
    })
    .returning({ ruleId: categorizationRules.ruleId });

  return ok({ ruleId: row.ruleId });
}

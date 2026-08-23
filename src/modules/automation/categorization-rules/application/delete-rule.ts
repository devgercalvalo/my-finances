import { and, eq } from "drizzle-orm";
import { db } from "@/infrastructure/database/client";
import { categorizationRules } from "@/infrastructure/database/schema";
import { err, ok, type Result } from "@/shared/domain/result";
import { RuleNotFoundError } from "../domain/categorization-rule-errors";

export async function deleteRule(
  userId: string,
  ruleId: string,
): Promise<Result<true, RuleNotFoundError>> {
  const deleted = await db
    .delete(categorizationRules)
    .where(
      and(eq(categorizationRules.ruleId, ruleId), eq(categorizationRules.userId, userId)),
    )
    .returning({ ruleId: categorizationRules.ruleId });

  if (deleted.length === 0) {
    return err(new RuleNotFoundError());
  }

  return ok(true);
}

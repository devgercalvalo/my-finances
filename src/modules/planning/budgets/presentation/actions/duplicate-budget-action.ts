"use server";

import { redirect } from "next/navigation";
import { requireAuthenticatedUser } from "@/infrastructure/auth/current-user";
import { duplicateBudget } from "../../application/duplicate-budget";
import { duplicateBudgetSchema } from "../schemas/duplicate-budget-schema";

export type DuplicateBudgetActionState = {
  error: string | null;
};

export async function duplicateBudgetAction(
  budgetId: string,
  _prevState: DuplicateBudgetActionState,
  formData: FormData,
): Promise<DuplicateBudgetActionState> {
  const parsed = duplicateBudgetSchema.safeParse({
    period: formData.get("period"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Revisa los datos ingresados." };
  }

  const user = await requireAuthenticatedUser();

  const result = await duplicateBudget(user.userId, budgetId, parsed.data);

  if (!result.ok) {
    return { error: result.error.message };
  }

  redirect(`/budgets/${result.value.budgetId}`);
}

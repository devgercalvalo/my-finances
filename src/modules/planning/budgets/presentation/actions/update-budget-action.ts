"use server";

import { revalidatePath } from "next/cache";
import { requireAuthenticatedUser } from "@/infrastructure/auth/current-user";
import { updateBudget } from "../../application/update-budget";
import { updateBudgetSchema } from "../schemas/update-budget-schema";

export type UpdateBudgetActionState = {
  error: string | null;
  success?: boolean;
};

export async function updateBudgetAction(
  budgetId: string,
  _prevState: UpdateBudgetActionState,
  formData: FormData,
): Promise<UpdateBudgetActionState> {
  const parsed = updateBudgetSchema.safeParse({
    name: formData.get("name"),
    categoryIds: formData.getAll("categoryIds"),
    amount: formData.get("amount"),
    warningPercentage: formData.get("warningPercentage"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Revisa los datos ingresados." };
  }

  const user = await requireAuthenticatedUser();

  const result = await updateBudget(user.userId, budgetId, parsed.data);

  if (!result.ok) {
    return { error: result.error.message };
  }

  revalidatePath("/budgets");
  revalidatePath(`/budgets/${budgetId}`);

  return { error: null, success: true };
}

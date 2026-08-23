"use server";

import { redirect } from "next/navigation";
import { requireAuthenticatedUser } from "@/infrastructure/auth/current-user";
import { createBudget } from "../../application/create-budget";
import { createBudgetSchema } from "../schemas/create-budget-schema";

export type CreateBudgetActionState = {
  error: string | null;
};

export async function createBudgetAction(
  _prevState: CreateBudgetActionState,
  formData: FormData,
): Promise<CreateBudgetActionState> {
  const parsed = createBudgetSchema.safeParse({
    name: formData.get("name"),
    categoryIds: formData.getAll("categoryIds"),
    period: formData.get("period"),
    amount: formData.get("amount"),
    warningPercentage: formData.get("warningPercentage"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Revisa los datos ingresados." };
  }

  const user = await requireAuthenticatedUser();

  const result = await createBudget(user.userId, parsed.data);

  if (!result.ok) {
    return { error: result.error.message };
  }

  redirect("/budgets");
}

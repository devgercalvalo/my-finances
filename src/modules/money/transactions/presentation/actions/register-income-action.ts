"use server";

import { redirect } from "next/navigation";
import { requireAuthenticatedUser } from "@/infrastructure/auth/current-user";
import { registerIncome } from "../../application/register-income";
import { registerIncomeSchema } from "../schemas/register-income-schema";

export type RegisterIncomeActionState = {
  error: string | null;
};

export async function registerIncomeAction(
  _prevState: RegisterIncomeActionState,
  formData: FormData,
): Promise<RegisterIncomeActionState> {
  const parsed = registerIncomeSchema.safeParse({
    accountId: formData.get("accountId"),
    amount: formData.get("amount"),
    operationDate: formData.get("operationDate"),
    description: formData.get("description"),
    categoryId: formData.get("categoryId") ?? "",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Revisa los datos ingresados." };
  }

  const user = await requireAuthenticatedUser();

  const result = await registerIncome(user.userId, {
    accountId: parsed.data.accountId,
    amount: parsed.data.amount,
    operationDate: parsed.data.operationDate,
    description: parsed.data.description,
    categoryId: parsed.data.categoryId || null,
  });

  if (!result.ok) {
    return { error: result.error.message };
  }

  redirect("/transactions");
}

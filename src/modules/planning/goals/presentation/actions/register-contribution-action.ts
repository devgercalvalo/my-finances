"use server";

import { revalidatePath } from "next/cache";
import { requireAuthenticatedUser } from "@/infrastructure/auth/current-user";
import { registerContribution } from "../../application/register-contribution";
import { registerContributionSchema } from "../schemas/register-contribution-schema";

export type RegisterContributionActionState = {
  error: string | null;
};

export async function registerContributionAction(
  goalId: string,
  _prevState: RegisterContributionActionState,
  formData: FormData,
): Promise<RegisterContributionActionState> {
  const parsed = registerContributionSchema.safeParse({
    transactionId: formData.get("transactionId"),
    amount: formData.get("amount"),
    contributionDate: formData.get("contributionDate"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Revisa los datos ingresados." };
  }

  const user = await requireAuthenticatedUser();

  const result = await registerContribution(user.userId, goalId, parsed.data);

  if (!result.ok) {
    return { error: result.error.message };
  }

  revalidatePath(`/goals/${goalId}`);
  revalidatePath("/goals");

  return { error: null };
}

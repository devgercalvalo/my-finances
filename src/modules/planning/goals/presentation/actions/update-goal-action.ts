"use server";

import { revalidatePath } from "next/cache";
import { requireAuthenticatedUser } from "@/infrastructure/auth/current-user";
import { updateGoal } from "../../application/update-goal";
import { updateGoalSchema } from "../schemas/update-goal-schema";

export type UpdateGoalActionState = {
  error: string | null;
  success?: boolean;
};

export async function updateGoalAction(
  goalId: string,
  _prevState: UpdateGoalActionState,
  formData: FormData,
): Promise<UpdateGoalActionState> {
  const parsed = updateGoalSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description") ?? "",
    targetAmount: formData.get("targetAmount"),
    targetDate: formData.get("targetDate"),
    priority: formData.get("priority"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Revisa los datos ingresados." };
  }

  const user = await requireAuthenticatedUser();

  const result = await updateGoal(user.userId, goalId, {
    name: parsed.data.name,
    description: parsed.data.description || null,
    targetAmount: parsed.data.targetAmount,
    targetDate: parsed.data.targetDate,
    priority: parsed.data.priority,
  });

  if (!result.ok) {
    return { error: result.error.message };
  }

  revalidatePath("/goals");
  revalidatePath(`/goals/${goalId}`);

  return { error: null, success: true };
}

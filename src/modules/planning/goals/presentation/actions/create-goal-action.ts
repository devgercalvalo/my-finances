"use server";

import { redirect } from "next/navigation";
import { requireAuthenticatedUser } from "@/infrastructure/auth/current-user";
import { createGoal } from "../../application/create-goal";
import { createGoalSchema } from "../schemas/create-goal-schema";

export type CreateGoalActionState = {
  error: string | null;
};

export async function createGoalAction(
  _prevState: CreateGoalActionState,
  formData: FormData,
): Promise<CreateGoalActionState> {
  const parsed = createGoalSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description") ?? "",
    goalType: formData.get("goalType"),
    targetAmount: formData.get("targetAmount"),
    targetDate: formData.get("targetDate"),
    priority: formData.get("priority"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Revisa los datos ingresados." };
  }

  const user = await requireAuthenticatedUser();

  const { goalId } = await createGoal(user.userId, {
    name: parsed.data.name,
    description: parsed.data.description || null,
    goalType: parsed.data.goalType,
    targetAmount: parsed.data.targetAmount,
    targetDate: parsed.data.targetDate,
    priority: parsed.data.priority,
  });

  redirect(`/goals/${goalId}`);
}

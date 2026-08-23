"use server";

import { revalidatePath } from "next/cache";
import { requireAuthenticatedUser } from "@/infrastructure/auth/current-user";
import { pauseGoal } from "../../application/pause-goal";

export async function pauseGoalAction(
  goalId: string,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- requerido por la firma de <form action>
  _formData: FormData,
): Promise<void> {
  const user = await requireAuthenticatedUser();
  await pauseGoal(user.userId, goalId);
  revalidatePath("/goals");
  revalidatePath(`/goals/${goalId}`);
}

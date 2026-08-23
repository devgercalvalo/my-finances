"use server";

import { redirect } from "next/navigation";
import { requireAuthenticatedUser } from "@/infrastructure/auth/current-user";
import { registerAdjustment } from "../../application/register-adjustment";
import { registerAdjustmentSchema } from "../schemas/register-adjustment-schema";

export type RegisterAdjustmentActionState = {
  error: string | null;
};

export async function registerAdjustmentAction(
  _prevState: RegisterAdjustmentActionState,
  formData: FormData,
): Promise<RegisterAdjustmentActionState> {
  const parsed = registerAdjustmentSchema.safeParse({
    accountId: formData.get("accountId"),
    amount: formData.get("amount"),
    operationDate: formData.get("operationDate"),
    description: formData.get("description"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Revisa los datos ingresados." };
  }

  const user = await requireAuthenticatedUser();

  const result = await registerAdjustment(user.userId, parsed.data);

  if (!result.ok) {
    return { error: result.error.message };
  }

  redirect("/transactions");
}

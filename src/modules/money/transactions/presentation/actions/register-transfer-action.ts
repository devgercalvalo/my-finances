"use server";

import { redirect } from "next/navigation";
import { requireAuthenticatedUser } from "@/infrastructure/auth/current-user";
import { registerTransfer } from "../../application/register-transfer";
import { registerTransferSchema } from "../schemas/register-transfer-schema";

export type RegisterTransferActionState = {
  error: string | null;
};

export async function registerTransferAction(
  _prevState: RegisterTransferActionState,
  formData: FormData,
): Promise<RegisterTransferActionState> {
  const parsed = registerTransferSchema.safeParse({
    sourceAccountId: formData.get("sourceAccountId"),
    destinationAccountId: formData.get("destinationAccountId"),
    amount: formData.get("amount"),
    operationDate: formData.get("operationDate"),
    description: formData.get("description"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Revisa los datos ingresados." };
  }

  const user = await requireAuthenticatedUser();

  const result = await registerTransfer(user.userId, parsed.data);

  if (!result.ok) {
    return { error: result.error.message };
  }

  redirect("/transactions");
}

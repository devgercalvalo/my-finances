"use server";

import { revalidatePath } from "next/cache";
import { requireAuthenticatedUser } from "@/infrastructure/auth/current-user";
import { registerBalance } from "../../application/register-balance";
import { registerBalanceSchema } from "../schemas/register-balance-schema";

export type RegisterBalanceActionState = {
  error: string | null;
};

export async function registerBalanceAction(
  liabilityId: string,
  _prevState: RegisterBalanceActionState,
  formData: FormData,
): Promise<RegisterBalanceActionState> {
  const parsed = registerBalanceSchema.safeParse({
    balanceDate: formData.get("balanceDate"),
    outstandingBalance: formData.get("outstandingBalance"),
    source: formData.get("source"),
    notes: formData.get("notes") ?? "",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Revisa los datos ingresados." };
  }

  const user = await requireAuthenticatedUser();

  const result = await registerBalance(user.userId, liabilityId, {
    balanceDate: parsed.data.balanceDate,
    outstandingBalance: parsed.data.outstandingBalance,
    source: parsed.data.source,
    notes: parsed.data.notes || null,
  });

  if (!result.ok) {
    return { error: result.error.message };
  }

  revalidatePath("/wealth/liabilities");
  revalidatePath(`/wealth/liabilities/${liabilityId}`);

  return { error: null };
}

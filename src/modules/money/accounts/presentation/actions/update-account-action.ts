"use server";

import { revalidatePath } from "next/cache";
import { requireAuthenticatedUser } from "@/infrastructure/auth/current-user";
import { updateAccount } from "../../application/update-account";
import { updateAccountSchema } from "../schemas/update-account-schema";

export type UpdateAccountActionState = {
  error: string | null;
  success?: boolean;
};

export async function updateAccountAction(
  accountId: string,
  _prevState: UpdateAccountActionState,
  formData: FormData,
): Promise<UpdateAccountActionState> {
  const parsed = updateAccountSchema.safeParse({
    name: formData.get("name"),
    institutionName: formData.get("institutionName"),
    description: formData.get("description"),
    openedOn: formData.get("openedOn"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Revisa los datos ingresados." };
  }

  const user = await requireAuthenticatedUser();

  const result = await updateAccount(user.userId, accountId, {
    name: parsed.data.name,
    institutionName: parsed.data.institutionName || null,
    description: parsed.data.description || null,
    openedOn: parsed.data.openedOn || null,
  });

  if (!result.ok) {
    return { error: result.error.message };
  }

  revalidatePath(`/accounts/${accountId}`);
  revalidatePath("/accounts");

  return { error: null, success: true };
}

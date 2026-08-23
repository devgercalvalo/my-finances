"use server";

import { redirect } from "next/navigation";
import { requireAuthenticatedUser } from "@/infrastructure/auth/current-user";
import { createAccount } from "../../application/create-account";
import { createAccountSchema } from "../schemas/create-account-schema";

export type CreateAccountActionState = {
  error: string | null;
};

export async function createAccountAction(
  _prevState: CreateAccountActionState,
  formData: FormData,
): Promise<CreateAccountActionState> {
  const parsed = createAccountSchema.safeParse({
    name: formData.get("name"),
    accountType: formData.get("accountType"),
    currencyCode: formData.get("currencyCode"),
    institutionName: formData.get("institutionName"),
    description: formData.get("description"),
    openedOn: formData.get("openedOn"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Revisa los datos ingresados." };
  }

  const user = await requireAuthenticatedUser();

  const { accountId } = await createAccount(user.userId, {
    name: parsed.data.name,
    accountType: parsed.data.accountType,
    currencyCode: parsed.data.currencyCode,
    institutionName: parsed.data.institutionName || null,
    description: parsed.data.description || null,
    openedOn: parsed.data.openedOn || null,
  });

  redirect(`/accounts/${accountId}`);
}

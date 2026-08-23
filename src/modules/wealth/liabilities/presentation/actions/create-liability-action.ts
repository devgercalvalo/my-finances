"use server";

import { redirect } from "next/navigation";
import { requireAuthenticatedUser } from "@/infrastructure/auth/current-user";
import { createLiability } from "../../application/create-liability";
import { createLiabilitySchema } from "../schemas/create-liability-schema";

export type CreateLiabilityActionState = {
  error: string | null;
};

export async function createLiabilityAction(
  _prevState: CreateLiabilityActionState,
  formData: FormData,
): Promise<CreateLiabilityActionState> {
  const parsed = createLiabilitySchema.safeParse({
    name: formData.get("name"),
    liabilityType: formData.get("liabilityType"),
    currencyCode: formData.get("currencyCode"),
    description: formData.get("description") ?? "",
    originalAmount: formData.get("originalAmount") ?? "",
    contractedOn: formData.get("contractedOn") ?? "",
    estimatedPayoffDate: formData.get("estimatedPayoffDate") ?? "",
    initialBalance: formData.get("initialBalance"),
    initialBalanceDate: formData.get("initialBalanceDate"),
    relatedAssetId: formData.get("relatedAssetId") ?? "",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Revisa los datos ingresados." };
  }

  const user = await requireAuthenticatedUser();

  const result = await createLiability(user.userId, {
    name: parsed.data.name,
    liabilityType: parsed.data.liabilityType,
    currencyCode: parsed.data.currencyCode,
    description: parsed.data.description || null,
    originalAmount: parsed.data.originalAmount || null,
    contractedOn: parsed.data.contractedOn || null,
    estimatedPayoffDate: parsed.data.estimatedPayoffDate || null,
    initialBalance: parsed.data.initialBalance,
    initialBalanceDate: parsed.data.initialBalanceDate,
    relatedAssetId: parsed.data.relatedAssetId || null,
  });

  if (!result.ok) {
    return { error: result.error.message };
  }

  redirect(`/wealth/liabilities/${result.value.liabilityId}`);
}

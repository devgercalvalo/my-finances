"use server";

import { revalidatePath } from "next/cache";
import { requireAuthenticatedUser } from "@/infrastructure/auth/current-user";
import { updateLiability } from "../../application/update-liability";
import { updateLiabilitySchema } from "../schemas/update-liability-schema";

export type UpdateLiabilityActionState = {
  error: string | null;
  success?: boolean;
};

export async function updateLiabilityAction(
  liabilityId: string,
  _prevState: UpdateLiabilityActionState,
  formData: FormData,
): Promise<UpdateLiabilityActionState> {
  const parsed = updateLiabilitySchema.safeParse({
    name: formData.get("name"),
    liabilityType: formData.get("liabilityType"),
    description: formData.get("description") ?? "",
    estimatedPayoffDate: formData.get("estimatedPayoffDate") ?? "",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Revisa los datos ingresados." };
  }

  const user = await requireAuthenticatedUser();

  const result = await updateLiability(user.userId, liabilityId, {
    name: parsed.data.name,
    liabilityType: parsed.data.liabilityType,
    description: parsed.data.description || null,
    estimatedPayoffDate: parsed.data.estimatedPayoffDate || null,
  });

  if (!result.ok) {
    return { error: result.error.message };
  }

  revalidatePath("/wealth/liabilities");
  revalidatePath(`/wealth/liabilities/${liabilityId}`);

  return { error: null, success: true };
}

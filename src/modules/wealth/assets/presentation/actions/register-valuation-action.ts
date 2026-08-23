"use server";

import { revalidatePath } from "next/cache";
import { requireAuthenticatedUser } from "@/infrastructure/auth/current-user";
import { registerValuation } from "../../application/register-valuation";
import { registerValuationSchema } from "../schemas/register-valuation-schema";

export type RegisterValuationActionState = {
  error: string | null;
};

export async function registerValuationAction(
  assetId: string,
  _prevState: RegisterValuationActionState,
  formData: FormData,
): Promise<RegisterValuationActionState> {
  const parsed = registerValuationSchema.safeParse({
    valuationDate: formData.get("valuationDate"),
    value: formData.get("value"),
    source: formData.get("source"),
    notes: formData.get("notes") ?? "",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Revisa los datos ingresados." };
  }

  const user = await requireAuthenticatedUser();

  const result = await registerValuation(user.userId, assetId, {
    valuationDate: parsed.data.valuationDate,
    value: parsed.data.value,
    source: parsed.data.source,
    notes: parsed.data.notes || null,
  });

  if (!result.ok) {
    return { error: result.error.message };
  }

  revalidatePath("/wealth/assets");
  revalidatePath(`/wealth/assets/${assetId}`);

  return { error: null };
}

"use server";

import { redirect } from "next/navigation";
import { requireAuthenticatedUser } from "@/infrastructure/auth/current-user";
import { createAsset } from "../../application/create-asset";
import { createAssetSchema } from "../schemas/create-asset-schema";

export type CreateAssetActionState = {
  error: string | null;
};

export async function createAssetAction(
  _prevState: CreateAssetActionState,
  formData: FormData,
): Promise<CreateAssetActionState> {
  const parsed = createAssetSchema.safeParse({
    name: formData.get("name"),
    assetType: formData.get("assetType"),
    currencyCode: formData.get("currencyCode"),
    description: formData.get("description") ?? "",
    acquisitionDate: formData.get("acquisitionDate") ?? "",
    acquisitionValue: formData.get("acquisitionValue") ?? "",
    initialValue: formData.get("initialValue"),
    initialValuationDate: formData.get("initialValuationDate"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Revisa los datos ingresados." };
  }

  const user = await requireAuthenticatedUser();

  const { assetId } = await createAsset(user.userId, {
    name: parsed.data.name,
    assetType: parsed.data.assetType,
    currencyCode: parsed.data.currencyCode,
    description: parsed.data.description || null,
    acquisitionDate: parsed.data.acquisitionDate || null,
    acquisitionValue: parsed.data.acquisitionValue || null,
    initialValue: parsed.data.initialValue,
    initialValuationDate: parsed.data.initialValuationDate,
  });

  redirect(`/wealth/assets/${assetId}`);
}

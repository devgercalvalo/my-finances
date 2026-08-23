"use server";

import { revalidatePath } from "next/cache";
import { requireAuthenticatedUser } from "@/infrastructure/auth/current-user";
import { updateAsset } from "../../application/update-asset";
import { updateAssetSchema } from "../schemas/update-asset-schema";

export type UpdateAssetActionState = {
  error: string | null;
  success?: boolean;
};

export async function updateAssetAction(
  assetId: string,
  _prevState: UpdateAssetActionState,
  formData: FormData,
): Promise<UpdateAssetActionState> {
  const parsed = updateAssetSchema.safeParse({
    name: formData.get("name"),
    assetType: formData.get("assetType"),
    description: formData.get("description") ?? "",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Revisa los datos ingresados." };
  }

  const user = await requireAuthenticatedUser();

  const result = await updateAsset(user.userId, assetId, {
    name: parsed.data.name,
    assetType: parsed.data.assetType,
    description: parsed.data.description || null,
  });

  if (!result.ok) {
    return { error: result.error.message };
  }

  revalidatePath("/wealth/assets");
  revalidatePath(`/wealth/assets/${assetId}`);

  return { error: null, success: true };
}

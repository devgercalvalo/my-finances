"use server";

import { revalidatePath } from "next/cache";
import { requireAuthenticatedUser } from "@/infrastructure/auth/current-user";
import { linkLiabilityToAsset } from "../../application/link-liability-to-asset";
import { linkAssetSchema } from "../schemas/link-asset-schema";

export type LinkAssetActionState = {
  error: string | null;
};

export async function linkAssetAction(
  liabilityId: string,
  _prevState: LinkAssetActionState,
  formData: FormData,
): Promise<LinkAssetActionState> {
  const parsed = linkAssetSchema.safeParse({
    assetId: formData.get("assetId"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Revisa los datos ingresados." };
  }

  const user = await requireAuthenticatedUser();

  const result = await linkLiabilityToAsset(
    user.userId,
    liabilityId,
    parsed.data.assetId,
  );

  if (!result.ok) {
    return { error: result.error.message };
  }

  revalidatePath(`/wealth/liabilities/${liabilityId}`);

  return { error: null };
}

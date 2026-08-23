"use server";

import { revalidatePath } from "next/cache";
import { requireAuthenticatedUser } from "@/infrastructure/auth/current-user";
import { disposeAsset } from "../../application/dispose-asset";

export async function disposeAssetAction(
  assetId: string,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- requerido por la firma de <form action>
  _formData: FormData,
): Promise<void> {
  const user = await requireAuthenticatedUser();
  await disposeAsset(user.userId, assetId);
  revalidatePath("/wealth/assets");
  revalidatePath(`/wealth/assets/${assetId}`);
}

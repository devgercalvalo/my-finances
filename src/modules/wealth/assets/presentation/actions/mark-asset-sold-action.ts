"use server";

import { revalidatePath } from "next/cache";
import { requireAuthenticatedUser } from "@/infrastructure/auth/current-user";
import { markAssetSold } from "../../application/mark-asset-sold";

export async function markAssetSoldAction(
  assetId: string,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- requerido por la firma de <form action>
  _formData: FormData,
): Promise<void> {
  const user = await requireAuthenticatedUser();
  await markAssetSold(user.userId, assetId);
  revalidatePath("/wealth/assets");
  revalidatePath(`/wealth/assets/${assetId}`);
}

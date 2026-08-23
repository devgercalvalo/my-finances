import { and, eq } from "drizzle-orm";
import { db } from "@/infrastructure/database/client";
import { assetLiabilities, liabilities } from "@/infrastructure/database/schema";
import { getAssetDetail, AssetNotFoundError } from "@/modules/wealth/assets";
import { err, ok, type Result } from "@/shared/domain/result";
import { LiabilityNotFoundError } from "../domain/liability-errors";

/**
 * Asocia (o reemplaza la asociación de) un pasivo con un activo
 * (RN-LIA-007; docs/04-api/liabilities.md, sección 9). Puramente
 * informativa: no modifica el valor de ninguno de los dos.
 */
export async function linkLiabilityToAsset(
  userId: string,
  liabilityId: string,
  assetId: string,
): Promise<Result<true, LiabilityNotFoundError | AssetNotFoundError>> {
  const [liability] = await db
    .select({ liabilityId: liabilities.liabilityId })
    .from(liabilities)
    .where(and(eq(liabilities.liabilityId, liabilityId), eq(liabilities.userId, userId)));

  if (!liability) {
    return err(new LiabilityNotFoundError());
  }

  const asset = await getAssetDetail(userId, assetId);
  if (!asset) {
    return err(new AssetNotFoundError());
  }

  await db.transaction(async (tx) => {
    await tx
      .delete(assetLiabilities)
      .where(eq(assetLiabilities.liabilityId, liabilityId));
    await tx.insert(assetLiabilities).values({ assetId, liabilityId });
  });

  return ok(true);
}

import { and, eq } from "drizzle-orm";
import { db } from "@/infrastructure/database/client";
import { assets } from "@/infrastructure/database/schema";
import { err, ok, type Result } from "@/shared/domain/result";
import { AssetNotFoundError } from "../domain/asset-errors";

/**
 * Marca un activo como vendido (RN-AST-004): deja de sumar al patrimonio
 * vigente, conservando su historial de valuaciones.
 */
export async function markAssetSold(
  userId: string,
  assetId: string,
): Promise<Result<true, AssetNotFoundError>> {
  const [row] = await db
    .update(assets)
    .set({ status: "SOLD", soldAt: new Date(), updatedAt: new Date() })
    .where(and(eq(assets.assetId, assetId), eq(assets.userId, userId)))
    .returning({ assetId: assets.assetId });

  if (!row) {
    return err(new AssetNotFoundError());
  }

  return ok(true);
}

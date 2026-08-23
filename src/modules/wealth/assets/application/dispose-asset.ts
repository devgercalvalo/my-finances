import { and, eq } from "drizzle-orm";
import { db } from "@/infrastructure/database/client";
import { assets } from "@/infrastructure/database/schema";
import { err, ok, type Result } from "@/shared/domain/result";
import { AssetNotFoundError } from "../domain/asset-errors";

/**
 * Marca un activo como dado de baja (docs/03-features/assets.md, caso de
 * uso "Marcar como dado de baja") — por ejemplo, un vehículo siniestrado
 * o un bien perdido. Conserva su historial de valuaciones.
 */
export async function disposeAsset(
  userId: string,
  assetId: string,
): Promise<Result<true, AssetNotFoundError>> {
  const [row] = await db
    .update(assets)
    .set({ status: "DISPOSED", disposedAt: new Date(), updatedAt: new Date() })
    .where(and(eq(assets.assetId, assetId), eq(assets.userId, userId)))
    .returning({ assetId: assets.assetId });

  if (!row) {
    return err(new AssetNotFoundError());
  }

  return ok(true);
}

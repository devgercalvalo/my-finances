import { and, eq } from "drizzle-orm";
import { db } from "@/infrastructure/database/client";
import { assets } from "@/infrastructure/database/schema";
import { err, ok, type Result } from "@/shared/domain/result";
import { AssetNotFoundError } from "../domain/asset-errors";
import type { AssetType } from "../domain/asset-type";

export type UpdateAssetInput = {
  name?: string;
  description?: string | null;
  assetType?: AssetType;
};

/**
 * Edita nombre, descripción o tipo (docs/04-api/assets.md, sección 6).
 * Nunca modifica el historial de valuaciones (RN-AST-003) ni la moneda.
 */
export async function updateAsset(
  userId: string,
  assetId: string,
  input: UpdateAssetInput,
): Promise<Result<true, AssetNotFoundError>> {
  const updates: Record<string, unknown> = { updatedAt: new Date() };
  if (input.name !== undefined) updates.name = input.name;
  if (input.description !== undefined) updates.description = input.description;
  if (input.assetType !== undefined) updates.assetType = input.assetType;

  const [row] = await db
    .update(assets)
    .set(updates)
    .where(and(eq(assets.assetId, assetId), eq(assets.userId, userId)))
    .returning({ assetId: assets.assetId });

  if (!row) {
    return err(new AssetNotFoundError());
  }

  return ok(true);
}

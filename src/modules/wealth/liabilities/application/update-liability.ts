import { and, eq } from "drizzle-orm";
import { db } from "@/infrastructure/database/client";
import { liabilities } from "@/infrastructure/database/schema";
import { err, ok, type Result } from "@/shared/domain/result";
import { LiabilityNotFoundError } from "../domain/liability-errors";
import type { LiabilityType } from "../domain/liability-type";

export type UpdateLiabilityInput = {
  name?: string;
  description?: string | null;
  liabilityType?: LiabilityType;
  estimatedPayoffDate?: string | null;
};

/**
 * Edita nombre, descripción, tipo o fecha estimada de liquidación
 * (docs/04-api/liabilities.md, sección 6). No modifica el historial de
 * saldo.
 */
export async function updateLiability(
  userId: string,
  liabilityId: string,
  input: UpdateLiabilityInput,
): Promise<Result<true, LiabilityNotFoundError>> {
  const updates: Record<string, unknown> = { updatedAt: new Date() };
  if (input.name !== undefined) updates.name = input.name;
  if (input.description !== undefined) updates.description = input.description;
  if (input.liabilityType !== undefined) updates.liabilityType = input.liabilityType;
  if (input.estimatedPayoffDate !== undefined) {
    updates.estimatedPayoffDate = input.estimatedPayoffDate;
  }

  const [row] = await db
    .update(liabilities)
    .set(updates)
    .where(and(eq(liabilities.liabilityId, liabilityId), eq(liabilities.userId, userId)))
    .returning({ liabilityId: liabilities.liabilityId });

  if (!row) {
    return err(new LiabilityNotFoundError());
  }

  return ok(true);
}

import { and, eq } from "drizzle-orm";
import { db } from "@/infrastructure/database/client";
import { liabilities } from "@/infrastructure/database/schema";
import { err, ok, type Result } from "@/shared/domain/result";
import { LiabilityNotFoundError } from "../domain/liability-errors";

/**
 * Marca un pasivo como liquidado (RN-LIA-005; docs/04-api/liabilities.md,
 * sección 10). Se recomienda validar que el último saldo sea cero desde
 * la interfaz, pero la decisión final de invocar esta acción es del
 * usuario (no se bloquea aquí).
 */
export async function payOffLiability(
  userId: string,
  liabilityId: string,
): Promise<Result<true, LiabilityNotFoundError>> {
  const [row] = await db
    .update(liabilities)
    .set({ status: "PAID", paidAt: new Date(), updatedAt: new Date() })
    .where(and(eq(liabilities.liabilityId, liabilityId), eq(liabilities.userId, userId)))
    .returning({ liabilityId: liabilities.liabilityId });

  if (!row) {
    return err(new LiabilityNotFoundError());
  }

  return ok(true);
}

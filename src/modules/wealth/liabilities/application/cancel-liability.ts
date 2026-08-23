import { and, eq } from "drizzle-orm";
import { db } from "@/infrastructure/database/client";
import { liabilities } from "@/infrastructure/database/schema";
import { err, ok, type Result } from "@/shared/domain/result";
import { LiabilityNotFoundError } from "../domain/liability-errors";

/**
 * Cancela un pasivo (docs/03-features/liabilities.md, caso de uso
 * "Cancelar pasivo") cuando deja de ser vigente por una razón distinta a
 * su liquidación completa, conservando su historial (RN-LIA-008).
 */
export async function cancelLiability(
  userId: string,
  liabilityId: string,
): Promise<Result<true, LiabilityNotFoundError>> {
  const [row] = await db
    .update(liabilities)
    .set({ status: "CANCELLED", cancelledAt: new Date(), updatedAt: new Date() })
    .where(and(eq(liabilities.liabilityId, liabilityId), eq(liabilities.userId, userId)))
    .returning({ liabilityId: liabilities.liabilityId });

  if (!row) {
    return err(new LiabilityNotFoundError());
  }

  return ok(true);
}

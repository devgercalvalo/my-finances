import { and, eq, ne } from "drizzle-orm";
import { db } from "@/infrastructure/database/client";
import { financialAccounts } from "@/infrastructure/database/schema";
import { err, ok, type Result } from "@/shared/domain/result";
import {
  AccountAlreadyArchivedError,
  AccountNotFoundError,
} from "../domain/account-errors";

/**
 * Archiva una cuenta (RN-ACC-004/RN-ACC-005): nunca se elimina físicamente,
 * solo deja de aceptar nuevas transacciones. Actualización condicional por
 * estado para no archivar dos veces por error.
 */
export async function archiveAccount(
  userId: string,
  accountId: string,
): Promise<Result<true, AccountNotFoundError | AccountAlreadyArchivedError>> {
  const [row] = await db
    .update(financialAccounts)
    .set({ status: "ARCHIVED", archivedAt: new Date(), updatedAt: new Date() })
    .where(
      and(
        eq(financialAccounts.accountId, accountId),
        eq(financialAccounts.userId, userId),
        ne(financialAccounts.status, "ARCHIVED"),
      ),
    )
    .returning({ accountId: financialAccounts.accountId });

  if (row) {
    return ok(true);
  }

  const [existing] = await db
    .select({ status: financialAccounts.status })
    .from(financialAccounts)
    .where(
      and(
        eq(financialAccounts.accountId, accountId),
        eq(financialAccounts.userId, userId),
      ),
    );

  if (!existing) {
    return err(new AccountNotFoundError());
  }

  return err(new AccountAlreadyArchivedError());
}

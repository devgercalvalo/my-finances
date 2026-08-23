import { and, eq } from "drizzle-orm";
import { db } from "@/infrastructure/database/client";
import { financialAccounts } from "@/infrastructure/database/schema";
import { err, ok, type Result } from "@/shared/domain/result";
import { AccountNotFoundError } from "../domain/account-errors";

export type UpdateAccountInput = {
  name?: string;
  institutionName?: string | null;
  description?: string | null;
  openedOn?: string | null;
};

/**
 * Edita una cuenta (docs/03-features/accounts.md, caso de uso "Actualizar
 * cuenta"). Nunca permite modificar `accountType`, `currencyCode` ni el
 * propietario (RN-ACC-002); esos campos ni siquiera se aceptan aquí.
 */
export async function updateAccount(
  userId: string,
  accountId: string,
  input: UpdateAccountInput,
): Promise<Result<true, AccountNotFoundError>> {
  const [row] = await db
    .update(financialAccounts)
    .set({ ...input, updatedAt: new Date() })
    .where(
      and(
        eq(financialAccounts.accountId, accountId),
        eq(financialAccounts.userId, userId),
      ),
    )
    .returning({ accountId: financialAccounts.accountId });

  if (!row) {
    return err(new AccountNotFoundError());
  }

  return ok(true);
}

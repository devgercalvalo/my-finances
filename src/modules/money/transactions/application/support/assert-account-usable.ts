import { and, eq } from "drizzle-orm";
import { db } from "@/infrastructure/database/client";
import { financialAccounts } from "@/infrastructure/database/schema";
import { err, ok, type Result } from "@/shared/domain/result";
import { AccountNotFoundError } from "@/modules/money/accounts";
import { AccountNotActiveError } from "../../domain/transaction-errors";

export type UsableAccount = {
  accountId: string;
  accountType: string;
  currencyCode: string;
};

/**
 * RN-TXN-006 y RN-TXN-014: la cuenta debe existir, pertenecer al usuario
 * autenticado y estar ACTIVE para poder usarse en una nueva transacción.
 */
export async function assertAccountUsable(
  userId: string,
  accountId: string,
): Promise<Result<UsableAccount, AccountNotFoundError | AccountNotActiveError>> {
  const [row] = await db
    .select({
      accountId: financialAccounts.accountId,
      accountType: financialAccounts.accountType,
      currencyCode: financialAccounts.currencyCode,
      status: financialAccounts.status,
    })
    .from(financialAccounts)
    .where(
      and(
        eq(financialAccounts.accountId, accountId),
        eq(financialAccounts.userId, userId),
      ),
    );

  if (!row) {
    return err(new AccountNotFoundError());
  }

  if (row.status !== "ACTIVE") {
    return err(new AccountNotActiveError());
  }

  return ok({
    accountId: row.accountId,
    accountType: row.accountType,
    currencyCode: row.currencyCode,
  });
}

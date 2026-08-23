import { db } from "@/infrastructure/database/client";
import { financialAccounts } from "@/infrastructure/database/schema";
import type { AccountType } from "../domain/account-type";

export type CreateAccountInput = {
  name: string;
  accountType: AccountType;
  currencyCode: string;
  institutionName?: string | null;
  description?: string | null;
  openedOn?: string | null;
};

/**
 * Crea una nueva cuenta (docs/03-features/accounts.md, caso de uso
 * "Crear cuenta"). El saldo nunca se captura aquí: se deriva siempre de
 * los movimientos confirmados (RN-ACC-003).
 */
export async function createAccount(
  userId: string,
  input: CreateAccountInput,
): Promise<{ accountId: string }> {
  const [row] = await db
    .insert(financialAccounts)
    .values({
      userId,
      name: input.name,
      accountType: input.accountType,
      currencyCode: input.currencyCode,
      institutionName: input.institutionName ?? null,
      description: input.description ?? null,
      openedOn: input.openedOn ?? null,
    })
    .returning({ accountId: financialAccounts.accountId });

  return row;
}

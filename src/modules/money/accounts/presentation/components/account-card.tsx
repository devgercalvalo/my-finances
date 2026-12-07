import Link from "next/link";
import { Card } from "@/components/ui/card";
import { CurrencyAmount } from "@/components/data-display/currency-amount";
import { ACCOUNT_TYPE_LABELS, type AccountType } from "../../domain/account-type";
import type { AccountListItem } from "../../application/list-accounts";

export function AccountCard({ account }: { account: AccountListItem }) {
  const isCreditCard = account.accountType === "CREDIT_CARD";

  return (
    <Link href={`/accounts/${account.accountId}`}>
      <Card className="flex flex-col gap-1 transition-colors hover:bg-(--color-border)/20">
        <div className="flex items-center justify-between">
          <span className="font-medium">{account.name}</span>
          {account.status !== "ACTIVE" && (
            <span className="text-xs text-(--color-text-secondary)">
              {account.status === "ARCHIVED" ? "Archivada" : "Inactiva"}
            </span>
          )}
        </div>
        <span className="text-xs text-(--color-text-secondary)">
          {ACCOUNT_TYPE_LABELS[account.accountType as AccountType] ?? account.accountType}
          {account.institutionName ? ` · ${account.institutionName}` : ""}
        </span>
        <CurrencyAmount
          amount={account.balance}
          currency={account.currencyCode}
          className="font-display mt-2 block text-2xl"
        />
        {isCreditCard && (
          <span className="text-xs text-(--color-text-secondary)">Deuda actual</span>
        )}
      </Card>
    </Link>
  );
}

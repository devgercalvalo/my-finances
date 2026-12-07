import { notFound } from "next/navigation";
import Link from "next/link";
import { requireAuthenticatedUser } from "@/infrastructure/auth/current-user";
import { getAccountDetail } from "@/modules/money/accounts/application/get-account-detail";
import { EditAccountForm } from "@/modules/money/accounts/presentation/components/edit-account-form";
import { ArchiveAccountButton } from "@/modules/money/accounts/presentation/components/archive-account-button";
import { CurrencyAmount } from "@/components/data-display/currency-amount";
import {
  ACCOUNT_TYPE_LABELS,
  type AccountType,
} from "@/modules/money/accounts/domain/account-type";

export default async function AccountDetailPage({
  params,
}: {
  params: Promise<{ accountId: string }>;
}) {
  const { accountId } = await params;
  const user = await requireAuthenticatedUser();
  const account = await getAccountDetail(user.userId, accountId);

  if (!account) {
    notFound();
  }

  const isCreditCard = account.accountType === "CREDIT_CARD";

  return (
    <div className="flex flex-col gap-8">
      <div>
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold md:text-3xl">{account.name}</h1>
          {account.status === "ACTIVE" && (
            <ArchiveAccountButton accountId={account.accountId} />
          )}
        </div>
        <p className="text-sm text-(--color-text-secondary)">
          {ACCOUNT_TYPE_LABELS[account.accountType as AccountType] ?? account.accountType}{" "}
          · {account.currencyCode}
        </p>

        <div className="mt-4">
          <span className="text-sm text-(--color-text-secondary)">
            {isCreditCard ? "Deuda actual" : "Saldo actual"}
          </span>
          <CurrencyAmount
            amount={account.balance}
            currency={account.currencyCode}
            className="block text-3xl"
          />
        </div>

        <Link
          href={`/accounts/${account.accountId}/cash-flow`}
          className="mt-2 inline-block text-sm underline"
        >
          Ver flujo de efectivo →
        </Link>
      </div>

      <section>
        <h2 className="font-display mb-3 text-xl font-medium">Editar información</h2>
        <EditAccountForm account={account} />
      </section>
    </div>
  );
}

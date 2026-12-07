import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/shared/presentation/cn";
import { requireAuthenticatedUser } from "@/infrastructure/auth/current-user";
import { listAccounts } from "@/modules/money/accounts/application/list-accounts";
import { AccountCard } from "@/modules/money/accounts/presentation/components/account-card";

export default async function AccountsPage() {
  const user = await requireAuthenticatedUser();
  const accounts = await listAccounts(user.userId);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold md:text-3xl">Cuentas</h1>
        <Link href="/accounts/new" className={cn(buttonVariants())}>
          + Nueva cuenta
        </Link>
      </div>

      {accounts.length === 0 ? (
        <p className="text-sm text-(--color-text-secondary)">
          Aún no tienes cuentas.
          <br />
          Comienza agregando la primera para registrar tus movimientos.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {accounts.map((account) => (
            <AccountCard key={account.accountId} account={account} />
          ))}
        </div>
      )}
    </div>
  );
}

import Link from "next/link";
import { Card } from "@/components/ui/card";
import { CurrencyAmount } from "@/components/data-display/currency-amount";
import type { AccountListItem } from "@/modules/money/accounts";

/**
 * Mis cuentas (docs/03-features/dashboard.md, sección 9;
 * docs/05-ui/dashboard.md, sección 5): una tarjeta por cuenta activa, con
 * la deuda de tarjetas de crédito claramente etiquetada.
 */
export function DashboardAccountsSection({ accounts }: { accounts: AccountListItem[] }) {
  return (
    <section>
      <h2 className="mb-3 text-sm font-medium text-(--color-text-secondary)">
        Mis cuentas
      </h2>
      {accounts.length === 0 ? (
        <p className="text-sm text-(--color-text-secondary)">
          Aún no tienes cuentas. Comienza agregando la primera para empezar a controlar
          tus finanzas.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {accounts.map((account) => {
            const isCreditCard = account.accountType === "CREDIT_CARD";
            return (
              <Link key={account.accountId} href={`/accounts/${account.accountId}`}>
                <Card className="flex flex-col gap-1 transition-colors hover:bg-(--color-border)/20">
                  <span className="font-medium">{account.name}</span>
                  <CurrencyAmount
                    amount={account.balance}
                    currency={account.currencyCode}
                    className="font-display text-2xl"
                  />
                  {isCreditCard && (
                    <span className="text-xs text-(--color-text-secondary)">
                      Deuda actual
                    </span>
                  )}
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}

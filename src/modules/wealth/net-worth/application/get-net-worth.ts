import { listAccounts } from "@/modules/money/accounts";
import { listAssets } from "@/modules/wealth/assets";
import { listLiabilities } from "@/modules/wealth/liabilities";
import { Money } from "@/shared/money/money";

export type NetWorth = {
  asOf: string;
  liquidAccountBalances: string;
  assetsValue: string;
  creditCardDebt: string;
  liabilitiesBalance: string;
  netWorth: string;
  currency: string;
};

const FALLBACK_CURRENCY = "MXN";

/**
 * Patrimonio neto consolidado (docs/03-features/liabilities.md, sección
 * 15; docs/04-api/liabilities.md, sección 12):
 *
 * ```text
 * Net Worth =
 *   Saldos líquidos de cuentas de Money
 * + Valor vigente de los activos ACTIVE (Wealth/Assets)
 * - Deuda de tarjetas de crédito (Money)
 * - Saldo pendiente de los pasivos ACTIVE (Wealth/Liabilities)
 * ```
 *
 * No persiste un valor propio: siempre se calcula al vuelo combinando
 * contratos públicos de Money, Assets y Liabilities (docs/02-architecture/
 * folder-structure.md, sección 46). Este es el cálculo canónico de
 * patrimonio — el Dashboard lo consume en vez de mantener su propia
 * aproximación.
 *
 * Simplificación del MVP (igual que en Accounts/Budgets/Goals): solo se
 * agregan cuentas, activos y pasivos que comparten una única moneda base;
 * el soporte multi-moneda real queda fuera de alcance.
 */
export async function getNetWorth(userId: string): Promise<NetWorth> {
  const [accounts, activeAssets, activeLiabilities] = await Promise.all([
    listAccounts(userId, { status: "ACTIVE" }),
    listAssets(userId, { status: "ACTIVE" }),
    listLiabilities(userId, { status: "ACTIVE" }),
  ]);

  const currency = accounts[0]?.currencyCode ?? FALLBACK_CURRENCY;

  let liquidAccountBalances = Money.zero(currency);
  let creditCardDebt = Money.zero(currency);
  for (const account of accounts) {
    if (account.currencyCode !== currency) continue;
    const balance = Money.fromDecimalString(account.balance, currency);
    if (account.accountType === "CREDIT_CARD") {
      if (balance.isNegative()) {
        creditCardDebt = creditCardDebt.add(balance.negate());
      }
    } else {
      liquidAccountBalances = liquidAccountBalances.add(balance);
    }
  }

  let assetsValue = Money.zero(currency);
  for (const asset of activeAssets) {
    if (asset.currencyCode !== currency) continue;
    assetsValue = assetsValue.add(Money.fromDecimalString(asset.currentValue, currency));
  }

  let liabilitiesBalance = Money.zero(currency);
  for (const liability of activeLiabilities) {
    if (liability.currencyCode !== currency) continue;
    liabilitiesBalance = liabilitiesBalance.add(
      Money.fromDecimalString(liability.outstandingBalance, currency),
    );
  }

  const netWorth = liquidAccountBalances
    .add(assetsValue)
    .subtract(creditCardDebt)
    .subtract(liabilitiesBalance);

  return {
    asOf: new Date().toISOString().slice(0, 10),
    liquidAccountBalances: liquidAccountBalances.toDecimalString(),
    assetsValue: assetsValue.toDecimalString(),
    creditCardDebt: creditCardDebt.toDecimalString(),
    liabilitiesBalance: liabilitiesBalance.toDecimalString(),
    netWorth: netWorth.toDecimalString(),
    currency,
  };
}

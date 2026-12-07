import { Money } from "@/shared/money/money";

type AccountWithBalance = { name: string; balance: string; currencyCode: string };

/**
 * Orden de "Mis cuentas" en el dashboard (docs/05-ui/dashboard.md, sección 5):
 * de mayor a menor saldo, así las tarjetas de crédito con deuda quedan al
 * final (la más endeudada hasta abajo). Solo aplica al dashboard: la pantalla
 * de Cuentas sigue alfabética (docs/03-features/accounts.md, sección 15).
 *
 * Saldos de monedas distintas no se comparan entre sí: se agrupan por moneda.
 * A igual saldo, desempata el nombre para que el orden sea estable.
 */
export function sortAccountsByBalanceDesc<T extends AccountWithBalance>(
  accounts: T[],
): T[] {
  return [...accounts].sort((a, b) => {
    if (a.currencyCode !== b.currencyCode) {
      return a.currencyCode.localeCompare(b.currencyCode);
    }
    const byBalance = Money.fromDecimalString(b.balance, b.currencyCode).compareTo(
      Money.fromDecimalString(a.balance, a.currencyCode),
    );
    return byBalance !== 0 ? byBalance : a.name.localeCompare(b.name, "es");
  });
}

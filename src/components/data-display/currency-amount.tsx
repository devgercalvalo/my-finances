import { cn } from "@/shared/presentation/cn";

export type CurrencyAmountTone = "positive" | "negative" | "neutral" | "auto";

type CurrencyAmountProps = {
  /** Monto en formato decimal, tal como lo entrega la API (docs/04-api). */
  amount: string;
  currency: string;
  locale?: string;
  /**
   * "auto" colorea según el signo del monto; úsalo para ingresos/gastos.
   * "neutral" nunca colorea (transferencias, pagos de tarjeta —
   * docs/05-ui/design-system.md, sección 4.2).
   */
  tone?: CurrencyAmountTone;
  className?: string;
};

/**
 * Presenta un monto monetario con su color semántico
 * (docs/05-ui/design-system.md, secciones 4.2 y 10).
 *
 * No realiza ningún cálculo financiero: únicamente formatea un valor que
 * ya fue calculado por el servidor.
 */
export function CurrencyAmount({
  amount,
  currency,
  locale = "es-MX",
  tone = "auto",
  className,
}: CurrencyAmountProps) {
  // Normaliza -0 a 0 (`-0 === 0`): un gasto de cero (`-${"0.00"}`) no debe
  // mostrarse como "-$0.00". Un valor inválido sigue viéndose como NaN, no
  // se disfraza de $0.00.
  const parsed = Number(amount);
  const numericValue = parsed === 0 ? 0 : parsed;
  const resolvedTone =
    tone === "auto" ? (numericValue < 0 ? "negative" : "positive") : tone;

  const formatted = new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
  }).format(numericValue);

  return (
    <span
      className={cn(
        // nowrap: el signo y la cifra nunca se separan en dos renglones.
        // Hereda la familia del contexto (texto o serif de `Stat`); las
        // cifras tabulares mantienen las columnas alineadas (design-system, 5).
        "whitespace-nowrap tabular-nums",
        resolvedTone === "positive" && "text-(--color-positive)",
        resolvedTone === "negative" && "text-(--color-negative)",
        resolvedTone === "neutral" && "text-(--color-text-primary)",
        className,
      )}
    >
      {formatted}
    </span>
  );
}

import { cn } from "@/shared/presentation/cn";

/**
 * Variación porcentual entre dos periodos (RN-CMP-004). El color siempre
 * acompaña el signo/texto, nunca es la única señal
 * (docs/05-ui/design-system.md, sección 12) — el signo (+/−) y la palabra
 * "Sin dato" ya comunican el estado sin depender del color.
 */
export function VariationBadge({
  variationPercentage,
  /** Si `false` (por ejemplo, Gastos), un valor positivo se muestra en rojo. */
  positiveIsGood = true,
}: {
  variationPercentage: number | null;
  positiveIsGood?: boolean;
}) {
  if (variationPercentage === null) {
    return <span className="text-xs text-[--color-text-secondary]">Sin dato</span>;
  }

  if (variationPercentage === 0) {
    return <span className="text-xs text-[--color-text-secondary]">Sin cambio</span>;
  }

  const isGood = positiveIsGood ? variationPercentage > 0 : variationPercentage < 0;
  const sign = variationPercentage > 0 ? "+" : "";

  return (
    <span
      className={cn(
        "text-xs font-medium",
        isGood ? "text-[--color-positive]" : "text-[--color-negative]",
      )}
    >
      {sign}
      {variationPercentage}%
    </span>
  );
}

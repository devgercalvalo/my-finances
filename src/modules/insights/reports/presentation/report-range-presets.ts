import { currentPeriod, periodToDateRange } from "@/shared/dates/month-period";

export type RangePreset = { label: string; from: string; to: string };

/**
 * Presets rápidos del selector de rango (docs/05-ui/reports.md, sección
 * 4). "Rango personalizado" no genera un preset: es simplemente dejar los
 * campos `from`/`to` del formulario con un valor distinto a estos tres.
 */
export function buildRangePresets(today: Date = new Date()): RangePreset[] {
  const thisMonthRange = periodToDateRange(currentPeriod());

  const previousMonthDate = new Date(today.getFullYear(), today.getMonth() - 1, 1);
  const previousMonth = `${previousMonthDate.getFullYear()}-${String(
    previousMonthDate.getMonth() + 1,
  ).padStart(2, "0")}`;
  const previousMonthRange = periodToDateRange(previousMonth);

  const year = today.getFullYear();

  return [
    { label: "Este mes", from: thisMonthRange.from, to: thisMonthRange.to },
    { label: "Mes anterior", from: previousMonthRange.from, to: previousMonthRange.to },
    { label: "Este año", from: `${year}-01-01`, to: `${year}-12-31` },
  ];
}

/**
 * Utilidades para trabajar con periodos mensuales (`YYYY-MM`), usadas por
 * más de un módulo (Insights/Dashboard, Planning/Budgets) — candidato
 * legítimo a `shared` según docs/02-architecture/folder-structure.md,
 * sección 40 (reutilización real, sin lenguaje específico de un contexto).
 */
const PERIOD_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;

/** El mes actual en formato `YYYY-MM`. */
export function currentPeriod(): string {
  return new Date().toISOString().slice(0, 7);
}

/**
 * Normaliza un periodo recibido por query string o formulario: si no
 * tiene el formato `YYYY-MM` esperado, se ignora silenciosamente y se usa
 * el mes actual.
 */
export function normalizePeriod(period: string | undefined | null): string {
  if (period && PERIOD_PATTERN.test(period)) {
    return period;
  }
  return currentPeriod();
}

export type DateRange = { from: string; to: string };

/** Convierte `YYYY-MM` en el primer y último día calendario de ese mes. */
export function periodToDateRange(period: string): DateRange {
  const [yearText, monthText] = period.split("-");
  const year = Number(yearText);
  const month = Number(monthText);
  const lastDay = new Date(year, month, 0).getDate();

  return {
    from: `${period}-01`,
    to: `${period}-${String(lastDay).padStart(2, "0")}`,
  };
}

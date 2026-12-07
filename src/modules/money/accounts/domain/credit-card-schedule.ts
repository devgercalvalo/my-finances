/**
 * Fechas de corte y de pago de una tarjeta de crédito
 * (docs/03-features/credit-card-reminders.md, RN-CCR-001/002).
 *
 * Ambos se capturan como "día del mes" (1–31). Si un mes no tiene ese día
 * (por ejemplo, 31 en febrero), la fecha cae en el último día de ese mes.
 * Todas las fechas son cadenas ISO `YYYY-MM-DD` en la zona horaria del
 * usuario: aquí no hay horas ni zonas, solo calendario.
 */

export type CreditCardSchedule = {
  statementDay: number;
  paymentDueDay: number;
};

export function isValidCardDay(day: number): boolean {
  return Number.isInteger(day) && day >= 1 && day <= 31;
}

/** Fecha del `day` en el mes dado, ajustada al último día si no existe. */
export function dayInMonth(year: number, month: number, day: number): string {
  const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return toIsoDate(year, month, Math.min(day, lastDay));
}

/** Próxima fecha (hoy incluido) en que cae ese día del mes. */
export function nextOccurrence(today: string, day: number): string {
  const [year, month] = parseIsoDate(today);
  const thisMonth = dayInMonth(year, month, day);
  if (thisMonth >= today) return thisMonth;
  return month === 12 ? dayInMonth(year + 1, 1, day) : dayInMonth(year, month + 1, day);
}

/** ¿`date` es una fecha en la que cae ese día del mes? */
export function isOccurrence(date: string, day: number): boolean {
  const [year, month] = parseIsoDate(date);
  return dayInMonth(year, month, day) === date;
}

export function addDays(date: string, days: number): string {
  const [year, month, dayOfMonth] = parseIsoDate(date);
  const result = new Date(Date.UTC(year, month - 1, dayOfMonth + days));
  return toIsoDate(
    result.getUTCFullYear(),
    result.getUTCMonth() + 1,
    result.getUTCDate(),
  );
}

function parseIsoDate(date: string): [number, number, number] {
  const [year, month, day] = date.split("-").map(Number);
  return [year, month, day];
}

function toIsoDate(year: number, month: number, day: number): string {
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

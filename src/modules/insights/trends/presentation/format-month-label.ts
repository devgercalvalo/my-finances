/** "2026-08" → "ago 2026" (docs/03-features/trends.md, sección 7). */
export function formatMonthLabel(period: string): string {
  const [year, month] = period.split("-").map(Number);
  const date = new Date(year, month - 1, 1);
  return date.toLocaleDateString("es-MX", { month: "short", year: "numeric" });
}

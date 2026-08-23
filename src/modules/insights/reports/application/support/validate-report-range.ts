import { err, ok, type Result } from "@/shared/domain/result";
import { InvalidRangeError, RangeTooLargeError } from "../../domain/report-errors";

const MAX_RANGE_MONTHS = 24;

/**
 * Valida el rango de fechas de un reporte (docs/04-api/reports.md,
 * sección 3; docs/03-features/reports.md, sección 10).
 */
export function validateReportRange(
  from: string,
  to: string,
): Result<true, InvalidRangeError | RangeTooLargeError> {
  if (to < from) {
    return err(new InvalidRangeError());
  }

  const [fromYear, fromMonth] = from.split("-").map(Number);
  const [toYear, toMonth] = to.split("-").map(Number);
  const monthsBetween = (toYear - fromYear) * 12 + (toMonth - fromMonth);

  if (monthsBetween > MAX_RANGE_MONTHS) {
    return err(new RangeTooLargeError());
  }

  return ok(true);
}

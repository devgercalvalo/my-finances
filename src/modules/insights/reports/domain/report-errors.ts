import { DomainError } from "@/shared/errors/domain-error";

/** docs/04-api/reports.md, sección 3: `to` anterior a `from`. */
export class InvalidRangeError extends DomainError {
  constructor() {
    super("INVALID_RANGE", "La fecha final no puede ser anterior a la fecha inicial.");
  }
}

/**
 * RN de validación en docs/03-features/reports.md, sección 10: rango
 * máximo exportable/consultable durante el MVP, 24 meses.
 */
export class RangeTooLargeError extends DomainError {
  constructor() {
    super(
      "RANGE_TOO_LARGE",
      "El rango seleccionado es demasiado amplio. Elige un periodo de hasta 24 meses.",
    );
  }
}

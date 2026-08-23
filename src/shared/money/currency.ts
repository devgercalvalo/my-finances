/**
 * Código de moneda ISO 4217 (docs/02-architecture/database.md, sección 3.4).
 */
export type CurrencyCode = string;

const ISO_4217_PATTERN = /^[A-Z]{3}$/;

export function isValidCurrencyCode(value: string): value is CurrencyCode {
  return ISO_4217_PATTERN.test(value);
}

export function assertValidCurrencyCode(value: string): CurrencyCode {
  if (!isValidCurrencyCode(value)) {
    throw new Error(`"${value}" no es un código de moneda ISO 4217 válido.`);
  }

  return value;
}

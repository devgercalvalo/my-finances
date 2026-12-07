import { assertValidCurrencyCode, type CurrencyCode } from "./currency";

/**
 * Value Object para montos monetarios.
 *
 * docs/02-architecture/tech-stack.md (sección 30) y
 * docs/02-architecture/database.md (sección 3.3) prohíben usar `number`
 * de JavaScript para cálculos financieros críticos, dado su error de
 * precisión en punto flotante.
 *
 * Internamente, el monto se guarda como `bigint` de "unidades menores"
 * escaladas a 4 decimales (misma escala que `NUMERIC(19, 4)` en
 * PostgreSQL), evitando aritmética de punto flotante. Toda entrada/salida
 * hacia la base de datos y hacia la API ocurre mediante cadenas decimales
 * (ver docs/04-api/authentication.md, sección 3.7).
 */
const SCALE = 4;
const SCALE_FACTOR = 10n ** BigInt(SCALE);

export class Money {
  private constructor(
    private readonly minorUnits: bigint,
    readonly currency: CurrencyCode,
  ) {}

  static fromDecimalString(amount: string, currency: string): Money {
    const validCurrency = assertValidCurrencyCode(currency);
    const minorUnits = decimalStringToMinorUnits(amount);
    return new Money(minorUnits, validCurrency);
  }

  static zero(currency: string): Money {
    return Money.fromDecimalString("0", currency);
  }

  add(other: Money): Money {
    this.assertSameCurrency(other);
    return new Money(this.minorUnits + other.minorUnits, this.currency);
  }

  subtract(other: Money): Money {
    this.assertSameCurrency(other);
    return new Money(this.minorUnits - other.minorUnits, this.currency);
  }

  negate(): Money {
    return new Money(-this.minorUnits, this.currency);
  }

  isZero(): boolean {
    return this.minorUnits === 0n;
  }

  isNegative(): boolean {
    return this.minorUnits < 0n;
  }

  isPositive(): boolean {
    return this.minorUnits > 0n;
  }

  equals(other: Money): boolean {
    return this.currency === other.currency && this.minorUnits === other.minorUnits;
  }

  /** Negativo si este monto es menor, 0 si es igual, positivo si es mayor. */
  compareTo(other: Money): number {
    this.assertSameCurrency(other);
    if (this.minorUnits === other.minorUnits) return 0;
    return this.minorUnits < other.minorUnits ? -1 : 1;
  }

  toDecimalString(): string {
    return minorUnitsToDecimalString(this.minorUnits);
  }

  private assertSameCurrency(other: Money): void {
    if (this.currency !== other.currency) {
      throw new Error(
        `No se pueden operar montos de monedas distintas: ${this.currency} vs ${other.currency}.`,
      );
    }
  }
}

function decimalStringToMinorUnits(amount: string): bigint {
  const trimmed = amount.trim();
  const match = /^(-?)(\d+)(?:\.(\d+))?$/.exec(trimmed);

  if (!match) {
    throw new Error(`"${amount}" no es un monto decimal válido.`);
  }

  const [, sign, integerPart, fractionalPart = ""] = match;
  const paddedFraction = (fractionalPart + "0".repeat(SCALE)).slice(0, SCALE);
  const combined = BigInt(integerPart + paddedFraction);

  return sign === "-" ? -combined : combined;
}

function minorUnitsToDecimalString(minorUnits: bigint): string {
  const isNegative = minorUnits < 0n;
  const absolute = isNegative ? -minorUnits : minorUnits;
  const integerPart = absolute / SCALE_FACTOR;
  const fractionalPart = (absolute % SCALE_FACTOR).toString().padStart(SCALE, "0");

  return `${isNegative ? "-" : ""}${integerPart}.${fractionalPart}`;
}

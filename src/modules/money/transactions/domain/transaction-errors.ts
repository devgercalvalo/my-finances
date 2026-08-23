import { DomainError } from "@/shared/errors/domain-error";

export class TransactionNotFoundError extends DomainError {
  constructor() {
    super("NOT_FOUND", "No encontramos esa transacción.");
  }
}

/** RN-TXN-011: solo se puede revertir una transacción CONFIRMED. */
export class TransactionNotConfirmedError extends DomainError {
  constructor() {
    super("NOT_CONFIRMED", "Solo se pueden revertir transacciones confirmadas.");
  }
}

/** RN-TXN-011: no se puede revertir dos veces. */
export class TransactionAlreadyReversedError extends DomainError {
  constructor() {
    super("ALREADY_REVERSED", "Esta transacción ya fue revertida.");
  }
}

/** RN-TXN-009: cuenta origen y destino deben ser distintas. */
export class SameAccountError extends DomainError {
  constructor() {
    super("SAME_ACCOUNT", "La cuenta origen y destino deben ser distintas.");
  }
}

/** RN-TXN-006: solo cuentas ACTIVE pueden usarse en nuevas transacciones. */
export class AccountNotActiveError extends DomainError {
  constructor() {
    super("ACCOUNT_NOT_ACTIVE", "Esa cuenta no está activa.");
  }
}

/** docs/04-api/transactions.md, sección 8: ADR-001. */
export class NotACreditCardError extends DomainError {
  constructor() {
    super("NOT_A_CREDIT_CARD", "La cuenta seleccionada no es una tarjeta de crédito.");
  }
}

/** RN-TXN-008: una transferencia del MVP exige la misma moneda. */
export class CurrencyMismatchError extends DomainError {
  constructor() {
    super(
      "CURRENCY_MISMATCH",
      "Ambas cuentas deben tener la misma moneda (fuera de alcance del MVP).",
    );
  }
}

/** docs/03-features/transactions.md, sección 13: la categoría debe compartir tipo. */
export class CategoryTypeMismatchError extends DomainError {
  constructor() {
    super(
      "CATEGORY_TYPE_MISMATCH",
      "La categoría seleccionada no corresponde a este tipo de transacción.",
    );
  }
}

/** RN-TXN-005: transferencias y pagos de tarjeta nunca usan categoría. */
export class CategoryNotAllowedError extends DomainError {
  constructor() {
    super(
      "CATEGORY_NOT_ALLOWED",
      "Las transferencias y los pagos de tarjeta no usan categoría.",
    );
  }
}

/** Una categoría inactiva no puede usarse en nuevas transacciones. */
export class CategoryNotActiveError extends DomainError {
  constructor() {
    super("CATEGORY_NOT_ACTIVE", "Esa categoría no está activa.");
  }
}

/** El monto debe ser mayor a cero (o distinto de cero en un ajuste). */
export class InvalidAmountError extends DomainError {
  constructor(message = "El monto debe ser mayor a cero.") {
    super("INVALID_AMOUNT", message);
  }
}

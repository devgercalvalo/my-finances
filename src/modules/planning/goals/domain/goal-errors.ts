import { DomainError } from "@/shared/errors/domain-error";

export class GoalNotFoundError extends DomainError {
  constructor() {
    super("NOT_FOUND", "No encontramos esa meta.");
  }
}

/** RN-GOL-005: la transacción debe existir, pertenecer al usuario y estar CONFIRMED. */
export class GoalTransactionNotFoundError extends DomainError {
  constructor() {
    super(
      "TRANSACTION_NOT_FOUND",
      "Esa transacción no existe, no te pertenece o no está confirmada.",
    );
  }
}

/** RN-GOL-006: el monto no puede superar lo disponible de la transacción. */
export class AmountExceedsTransactionError extends DomainError {
  constructor() {
    super(
      "AMOUNT_EXCEEDS_TRANSACTION",
      "El monto supera lo disponible de la transacción seleccionada.",
    );
  }
}

/** docs/03-features/goals.md, sección 13: la moneda debe coincidir con la de la meta. */
export class GoalCurrencyMismatchError extends DomainError {
  constructor() {
    super(
      "CURRENCY_MISMATCH",
      "La moneda de la transacción no coincide con la de la meta.",
    );
  }
}

import { DomainError } from "@/shared/errors/domain-error";

export class AccountNotFoundError extends DomainError {
  constructor() {
    super("ACCOUNT_NOT_FOUND", "No encontramos esa cuenta.");
  }
}

/**
 * RN-ACC-004/RN-ACC-005 (docs/03-features/accounts.md): una cuenta
 * archivada nunca se elimina, pero tampoco puede archivarse dos veces.
 */
export class AccountAlreadyArchivedError extends DomainError {
  constructor() {
    super("ALREADY_ARCHIVED", "Esta cuenta ya está archivada.");
  }
}

/**
 * RN-CCR-001 (docs/03-features/credit-card-reminders.md): solo las tarjetas
 * de crédito tienen día de corte y de pago.
 */
export class NotACreditCardError extends DomainError {
  constructor() {
    super(
      "NOT_A_CREDIT_CARD",
      "Solo las tarjetas de crédito tienen día de corte y de pago.",
    );
  }
}

export class InvalidCardDayError extends DomainError {
  constructor() {
    super("INVALID_CARD_DAY", "El día de corte y el de pago deben estar entre 1 y 31.");
  }
}

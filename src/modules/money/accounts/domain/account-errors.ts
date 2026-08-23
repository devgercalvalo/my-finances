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

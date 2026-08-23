import { DomainError } from "@/shared/errors/domain-error";

export class RuleNotFoundError extends DomainError {
  constructor() {
    super("NOT_FOUND", "No encontramos esa regla.");
  }
}

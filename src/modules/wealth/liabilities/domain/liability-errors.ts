import { DomainError } from "@/shared/errors/domain-error";

export class LiabilityNotFoundError extends DomainError {
  constructor() {
    super("NOT_FOUND", "No encontramos esa deuda.");
  }
}

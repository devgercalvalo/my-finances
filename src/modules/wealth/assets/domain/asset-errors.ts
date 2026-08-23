import { DomainError } from "@/shared/errors/domain-error";

export class AssetNotFoundError extends DomainError {
  constructor() {
    super("NOT_FOUND", "No encontramos ese activo.");
  }
}

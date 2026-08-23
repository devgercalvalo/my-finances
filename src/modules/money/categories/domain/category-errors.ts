import { DomainError } from "@/shared/errors/domain-error";

export class CategoryNotFoundError extends DomainError {
  constructor() {
    super("CATEGORY_NOT_FOUND", "No encontramos esa categoría.");
  }
}

export class ParentNotFoundError extends DomainError {
  constructor() {
    super("PARENT_NOT_FOUND", "La categoría padre no existe o no te pertenece.");
  }
}

/** RN-CAT-003: una subcategoría debe compartir el tipo de su padre. */
export class ParentTypeMismatchError extends DomainError {
  constructor() {
    super(
      "PARENT_TYPE_MISMATCH",
      "La categoría padre debe ser del mismo tipo (ingreso o gasto).",
    );
  }
}

/** RN-CAT-004: el MVP limita la jerarquía a dos niveles. */
export class MaxDepthExceededError extends DomainError {
  constructor() {
    super("MAX_DEPTH_EXCEEDED", "No se pueden crear subcategorías de una subcategoría.");
  }
}

export class DuplicateCategoryNameError extends DomainError {
  constructor() {
    super("DUPLICATE_NAME", "Ya existe una categoría con ese nombre en este nivel.");
  }
}

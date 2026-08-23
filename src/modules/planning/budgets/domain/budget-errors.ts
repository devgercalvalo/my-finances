import { DomainError } from "@/shared/errors/domain-error";

export class BudgetNotFoundError extends DomainError {
  constructor() {
    super("NOT_FOUND", "No encontramos ese presupuesto.");
  }
}

/** RN-BUD-002: un presupuesto debe tener al menos una categoría. */
export class NoCategoriesError extends DomainError {
  constructor() {
    super("NO_CATEGORIES", "Selecciona al menos una categoría.");
  }
}

/** docs/04-api/budgets.md, sección 4: todas las categorías deben ser EXPENSE. */
export class BudgetCategoryTypeMismatchError extends DomainError {
  constructor() {
    super("CATEGORY_TYPE_MISMATCH", "Todas las categorías deben ser de tipo gasto.");
  }
}

/**
 * No está definida como regla explícita en los docs (señalado como
 * pendiente en CHANGELOG.md); se agrega como salvaguarda de producto
 * razonable para evitar presupuestos redundantes que muestren el mismo
 * consumo dos veces. Solo se activa si ya existe un presupuesto ACTIVE
 * con alguna categoría en común dentro del mismo periodo exacto.
 */
export class DuplicateBudgetCategoryError extends DomainError {
  constructor() {
    super(
      "DUPLICATE_BUDGET_CATEGORY",
      "Ya tienes un presupuesto activo con alguna de estas categorías en este periodo. Edita ese presupuesto en vez de crear uno nuevo.",
    );
  }
}

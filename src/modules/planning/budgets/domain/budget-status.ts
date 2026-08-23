export const BUDGET_STATUSES = ["ACTIVE", "INACTIVE", "COMPLETED"] as const;
export type BudgetStatus = (typeof BUDGET_STATUSES)[number];

export const BUDGET_STATUS_LABELS: Record<BudgetStatus, string> = {
  ACTIVE: "Activo",
  INACTIVE: "Inactivo",
  COMPLETED: "Completado",
};

/**
 * Único periodo soportado por el MVP (docs/03-features/budgets.md,
 * sección 3; docs/02-architecture/database.md, sección 22).
 */
export const BUDGET_PERIOD_TYPE = "MONTHLY" as const;

/** Moneda por defecto de un presupuesto (mismo criterio que Accounts: MXN por defecto, sin selector todavía — MVP de una sola moneda). */
export const DEFAULT_BUDGET_CURRENCY = "MXN";

export const DEFAULT_WARNING_PERCENTAGE = 80;

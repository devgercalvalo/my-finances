export const GOAL_TYPES = [
  "GENERAL",
  "SAVINGS",
  "PURCHASE",
  "TRAVEL",
  "EDUCATION",
  "EMERGENCY_FUND",
  "RETIREMENT",
] as const;
export type GoalType = (typeof GOAL_TYPES)[number];

export const GOAL_TYPE_LABELS: Record<GoalType, string> = {
  GENERAL: "General",
  SAVINGS: "Ahorro",
  PURCHASE: "Compra",
  TRAVEL: "Viaje",
  EDUCATION: "Educación",
  EMERGENCY_FUND: "Fondo de emergencia",
  RETIREMENT: "Retiro",
};

export const GOAL_PRIORITIES = ["LOW", "MEDIUM", "HIGH", "CRITICAL"] as const;
export type GoalPriority = (typeof GOAL_PRIORITIES)[number];

export const GOAL_PRIORITY_LABELS: Record<GoalPriority, string> = {
  LOW: "Baja",
  MEDIUM: "Media",
  HIGH: "Alta",
  CRITICAL: "Crítica",
};

export const GOAL_STATUSES = ["ACTIVE", "PAUSED", "COMPLETED", "CANCELLED"] as const;
export type GoalStatus = (typeof GOAL_STATUSES)[number];

export const GOAL_STATUS_LABELS: Record<GoalStatus, string> = {
  ACTIVE: "Activa",
  PAUSED: "Pausada",
  COMPLETED: "Completada",
  CANCELLED: "Cancelada",
};

/** Mismo criterio simplificado que Budgets: MXN por defecto, sin selector todavía (MVP de una sola moneda). */
export const DEFAULT_GOAL_CURRENCY = "MXN";
export const DEFAULT_GOAL_PRIORITY: GoalPriority = "MEDIUM";
export const DEFAULT_GOAL_TYPE: GoalType = "GENERAL";

export const LIABILITY_TYPES = [
  "MORTGAGE",
  "AUTO_LOAN",
  "PERSONAL_LOAN",
  "BUSINESS_LOAN",
  "FAMILY_LOAN",
  "OTHER",
] as const;
export type LiabilityType = (typeof LIABILITY_TYPES)[number];

export const LIABILITY_TYPE_LABELS: Record<LiabilityType, string> = {
  MORTGAGE: "Hipoteca",
  AUTO_LOAN: "Crédito automotriz",
  PERSONAL_LOAN: "Préstamo personal",
  BUSINESS_LOAN: "Préstamo empresarial",
  FAMILY_LOAN: "Préstamo familiar",
  OTHER: "Otro",
};

export const LIABILITY_STATUSES = ["ACTIVE", "PAID", "CANCELLED"] as const;
export type LiabilityStatus = (typeof LIABILITY_STATUSES)[number];

export const LIABILITY_STATUS_LABELS: Record<LiabilityStatus, string> = {
  ACTIVE: "Activa",
  PAID: "Liquidada",
  CANCELLED: "Cancelada",
};

export const BALANCE_SOURCES = ["MANUAL", "PAYMENT", "IMPORT", "ADJUSTMENT"] as const;
export type BalanceSource = (typeof BALANCE_SOURCES)[number];

export const BALANCE_SOURCE_LABELS: Record<BalanceSource, string> = {
  MANUAL: "Manual",
  PAYMENT: "Pago",
  IMPORT: "Importación",
  ADJUSTMENT: "Ajuste",
};

/** Sin selector de moneda todavía (mismo criterio simplificado que Budgets/Goals). */
export const DEFAULT_LIABILITY_CURRENCY = "MXN";

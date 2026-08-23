export const ASSET_TYPES = [
  "CASH",
  "INVESTMENT",
  "REAL_ESTATE",
  "VEHICLE",
  "BUSINESS",
  "OTHER",
] as const;
export type AssetType = (typeof ASSET_TYPES)[number];

export const ASSET_TYPE_LABELS: Record<AssetType, string> = {
  CASH: "Efectivo",
  INVESTMENT: "Inversión",
  REAL_ESTATE: "Inmueble",
  VEHICLE: "Vehículo",
  BUSINESS: "Negocio",
  OTHER: "Otro",
};

export const ASSET_STATUSES = ["ACTIVE", "SOLD", "DISPOSED"] as const;
export type AssetStatus = (typeof ASSET_STATUSES)[number];

export const ASSET_STATUS_LABELS: Record<AssetStatus, string> = {
  ACTIVE: "Activo",
  SOLD: "Vendido",
  DISPOSED: "Dado de baja",
};

export const VALUATION_SOURCES = [
  "MANUAL",
  "PURCHASE",
  "MARKET",
  "ESTIMATE",
  "IMPORT",
] as const;
export type ValuationSource = (typeof VALUATION_SOURCES)[number];

export const VALUATION_SOURCE_LABELS: Record<ValuationSource, string> = {
  MANUAL: "Manual",
  PURCHASE: "Compra",
  MARKET: "Mercado",
  ESTIMATE: "Estimación",
  IMPORT: "Importación",
};

/** Sin selector de moneda todavía (mismo criterio simplificado que Budgets/Goals). */
export const DEFAULT_ASSET_CURRENCY = "MXN";

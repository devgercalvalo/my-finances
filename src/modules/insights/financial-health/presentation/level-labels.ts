import type { DebtLevel, EmergencyFundLevel } from "../application/get-financial-health";

export const EMERGENCY_FUND_LEVEL_LABELS: Record<EmergencyFundLevel, string> = {
  CRITICAL: "Crítico",
  LOW: "Bajo",
  ADEQUATE: "Adecuado",
  SOLID: "Sólido",
};

export const DEBT_LEVEL_LABELS: Record<DebtLevel, string> = {
  NONE: "Sin deuda",
  LOW: "Bajo",
  MODERATE: "Moderado",
  HIGH: "Alto",
};

/** Tono semántico de cada nivel — el color siempre acompaña la etiqueta, nunca es la única señal. */
export const EMERGENCY_FUND_LEVEL_TONE: Record<
  EmergencyFundLevel,
  "positive" | "warning" | "negative"
> = {
  CRITICAL: "negative",
  LOW: "warning",
  ADEQUATE: "positive",
  SOLID: "positive",
};

export const DEBT_LEVEL_TONE: Record<DebtLevel, "positive" | "warning" | "negative"> = {
  NONE: "positive",
  LOW: "positive",
  MODERATE: "warning",
  HIGH: "negative",
};

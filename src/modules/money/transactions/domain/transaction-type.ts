/**
 * Tipos de transacción del MVP (docs/01-domain/transactions.md, sección
 * "Tipos de transacción"; ADR-002, sección 10).
 *
 * No existe un tipo separado para "compra con tarjeta": sigue siendo
 * EXPENSE, solo que la cuenta afectada es de tipo CREDIT_CARD (ADR-001).
 */
export const TRANSACTION_TYPES = [
  "INCOME",
  "EXPENSE",
  "TRANSFER",
  "CREDIT_CARD_PAYMENT",
  "ADJUSTMENT",
  "REVERSAL",
] as const;

export type TransactionType = (typeof TRANSACTION_TYPES)[number];

export const TRANSACTION_TYPE_LABELS: Record<TransactionType, string> = {
  INCOME: "Ingreso",
  EXPENSE: "Gasto",
  TRANSFER: "Transferencia",
  CREDIT_CARD_PAYMENT: "Pago de tarjeta",
  ADJUSTMENT: "Ajuste",
  REVERSAL: "Reversa",
};

export const TRANSACTION_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "REVERSED",
  "CANCELLED",
] as const;

export type TransactionStatus = (typeof TRANSACTION_STATUSES)[number];

export const TRANSACTION_STATUS_LABELS: Record<TransactionStatus, string> = {
  PENDING: "Pendiente",
  CONFIRMED: "Confirmada",
  REVERSED: "Revertida",
  CANCELLED: "Cancelada",
};

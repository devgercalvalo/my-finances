/**
 * Tipos de cuenta expuestos por la funcionalidad Accounts durante el MVP
 * (docs/03-features/accounts.md, sección 3).
 *
 * El esquema de base de datos (docs/02-architecture/database.md, sección 10)
 * también permite `LOAN_ACCOUNT`, reservado para flujos futuros; no se
 * expone aquí porque el feature spec del MVP no lo contempla todavía.
 */
export const ACCOUNT_TYPES = [
  "BANK_ACCOUNT",
  "CASH",
  "DIGITAL_WALLET",
  "SAVINGS_ACCOUNT",
  "INVESTMENT_ACCOUNT",
  "CREDIT_CARD",
] as const;

export type AccountType = (typeof ACCOUNT_TYPES)[number];

export const ACCOUNT_TYPE_LABELS: Record<AccountType, string> = {
  BANK_ACCOUNT: "Cuenta bancaria",
  CASH: "Efectivo",
  DIGITAL_WALLET: "Wallet digital",
  SAVINGS_ACCOUNT: "Cuenta de ahorro",
  INVESTMENT_ACCOUNT: "Cuenta de inversión",
  CREDIT_CARD: "Tarjeta de crédito",
};

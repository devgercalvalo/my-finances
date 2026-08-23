import { z } from "zod";
import { BALANCE_SOURCES, LIABILITY_TYPES } from "../../domain/liability-type";

// docs/03-features/liabilities.md, sección 13 (Validaciones).

export const liabilityNameSchema = z
  .string()
  .trim()
  .min(1, "El nombre es obligatorio.")
  .max(150, "Máximo 150 caracteres.");

export const liabilityTypeSchema = z.enum(LIABILITY_TYPES, {
  message: "Selecciona un tipo válido.",
});

export const currencyCodeSchema = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^[A-Z]{3}$/, "Usa un código de moneda ISO 4217 (por ejemplo, MXN).");

export const nonNegativeBalanceSchema = z
  .string()
  .trim()
  .min(1, "El saldo es obligatorio.")
  .regex(/^\d+(\.\d{1,4})?$/, "Ingresa un monto válido.")
  .refine((value) => Number(value) >= 0, "El saldo no puede ser negativo.");

export const optionalNonNegativeAmountSchema = z
  .string()
  .trim()
  .optional()
  .or(z.literal(""))
  .refine(
    (value) => !value || /^\d+(\.\d{1,4})?$/.test(value),
    "Ingresa un monto válido.",
  );

export const optionalDateSchema = z.string().trim().optional().or(z.literal(""));

export const requiredDateSchema = z
  .string()
  .trim()
  .min(1, "La fecha es obligatoria.")
  .refine((value) => !Number.isNaN(Date.parse(value)), "Ingresa una fecha válida.");

export const balanceSourceSchema = z.enum(BALANCE_SOURCES, {
  message: "Selecciona una fuente válida.",
});

export const optionalAssetIdSchema = z.string().uuid().optional().or(z.literal(""));

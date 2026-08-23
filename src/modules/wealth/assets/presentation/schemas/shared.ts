import { z } from "zod";
import { ASSET_TYPES, VALUATION_SOURCES } from "../../domain/asset-type";

// docs/03-features/assets.md, sección 12 (Validaciones).

export const assetNameSchema = z
  .string()
  .trim()
  .min(1, "El nombre es obligatorio.")
  .max(150, "Máximo 150 caracteres.");

export const assetTypeSchema = z.enum(ASSET_TYPES, {
  message: "Selecciona un tipo válido.",
});

export const currencyCodeSchema = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^[A-Z]{3}$/, "Usa un código de moneda ISO 4217 (por ejemplo, MXN).");

/** El valor de un activo puede ser cero (RN-AST-... invariantes: valor >= 0). */
export const nonNegativeValueSchema = z
  .string()
  .trim()
  .min(1, "El valor es obligatorio.")
  .regex(/^\d+(\.\d{1,4})?$/, "Ingresa un monto válido.")
  .refine((value) => Number(value) >= 0, "El valor no puede ser negativo.");

export const optionalNonNegativeValueSchema = z
  .string()
  .trim()
  .optional()
  .or(z.literal(""))
  .refine(
    (value) => !value || /^\d+(\.\d{1,4})?$/.test(value),
    "Ingresa un monto válido.",
  );

export const pastOrTodayDateSchema = z
  .string()
  .trim()
  .optional()
  .or(z.literal(""))
  .refine(
    (value) => !value || value <= new Date().toISOString().slice(0, 10),
    "La fecha no puede ser futura.",
  );

export const requiredDateSchema = z
  .string()
  .trim()
  .min(1, "La fecha es obligatoria.")
  .refine((value) => !Number.isNaN(Date.parse(value)), "Ingresa una fecha válida.");

export const valuationSourceSchema = z.enum(VALUATION_SOURCES, {
  message: "Selecciona una fuente válida.",
});

import { z } from "zod";

// docs/03-features/budgets.md, sección 12 (Validaciones).

export const budgetNameSchema = z
  .string()
  .trim()
  .min(1, "El nombre es obligatorio.")
  .max(150, "Máximo 150 caracteres.");

export const budgetCategoryIdsSchema = z
  .array(z.string().uuid())
  .min(1, "Selecciona al menos una categoría.");

export const budgetAmountSchema = z
  .string()
  .trim()
  .min(1, "El monto es obligatorio.")
  .regex(/^\d+(\.\d{1,4})?$/, "Ingresa un monto válido mayor a cero.")
  .refine((value) => Number(value) > 0, "El monto debe ser mayor a cero.");

export const budgetPeriodSchema = z
  .string()
  .trim()
  .regex(/^\d{4}-(0[1-9]|1[0-2])$/, "Selecciona un mes válido.");

export const warningPercentageSchema = z.coerce
  .number()
  .int("Debe ser un número entero.")
  .min(1, "Debe estar entre 1 y 100.")
  .max(100, "Debe estar entre 1 y 100.");

import { z } from "zod";

// docs/03-features/transactions.md, sección 13 (Validaciones).

/** Monto positivo con hasta 4 decimales (NUMERIC(19,4)). El signo lo determina el caso de uso, no la captura. */
export const positiveAmountSchema = z
  .string()
  .trim()
  .min(1, "El monto es obligatorio.")
  .regex(/^\d+(\.\d{1,4})?$/, "Ingresa un monto válido mayor a cero.")
  .refine((value) => Number(value) > 0, "El monto debe ser mayor a cero.");

/** Monto firmado (ajustes): positivo o negativo, distinto de cero. */
export const signedAmountSchema = z
  .string()
  .trim()
  .min(1, "El monto es obligatorio.")
  .regex(/^-?\d+(\.\d{1,4})?$/, "Ingresa un monto válido.")
  .refine((value) => Number(value) !== 0, "El monto no puede ser cero.");

/** No podrá ser posterior al día de hoy (zona horaria del servidor). */
export const operationDateSchema = z
  .string()
  .trim()
  .min(1, "La fecha es obligatoria.")
  .refine((value) => !Number.isNaN(Date.parse(value)), "Ingresa una fecha válida.")
  .refine(
    (value) => value <= new Date().toISOString().slice(0, 10),
    "La fecha no puede ser futura.",
  );

export const descriptionSchema = z
  .string()
  .trim()
  .min(1, "La descripción es obligatoria.")
  .max(255, "Máximo 255 caracteres.");

export const accountIdSchema = z.string().uuid("Selecciona una cuenta válida.");

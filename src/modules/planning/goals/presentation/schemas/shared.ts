import { z } from "zod";
import { GOAL_PRIORITIES, GOAL_TYPES } from "../../domain/goal-type";

// docs/03-features/goals.md, sección 13 (Validaciones).

export const goalNameSchema = z
  .string()
  .trim()
  .min(1, "El nombre es obligatorio.")
  .max(150, "Máximo 150 caracteres.");

export const goalDescriptionSchema = z.string().trim().optional().or(z.literal(""));

export const goalTypeSchema = z.enum(GOAL_TYPES, {
  message: "Selecciona un tipo válido.",
});

export const goalTargetAmountSchema = z
  .string()
  .trim()
  .min(1, "El monto es obligatorio.")
  .regex(/^\d+(\.\d{1,4})?$/, "Ingresa un monto válido mayor a cero.")
  .refine((value) => Number(value) > 0, "El monto debe ser mayor a cero.");

export const goalTargetDateSchema = z
  .string()
  .trim()
  .min(1, "La fecha objetivo es obligatoria.")
  .refine((value) => !Number.isNaN(Date.parse(value)), "Ingresa una fecha válida.");

export const goalPrioritySchema = z.enum(GOAL_PRIORITIES, {
  message: "Selecciona una prioridad válida.",
});

export const contributionAmountSchema = z
  .string()
  .trim()
  .min(1, "El monto es obligatorio.")
  .regex(/^\d+(\.\d{1,4})?$/, "Ingresa un monto válido mayor a cero.")
  .refine((value) => Number(value) > 0, "El monto debe ser mayor a cero.");

export const contributionDateSchema = z
  .string()
  .trim()
  .min(1, "La fecha es obligatoria.")
  .refine((value) => !Number.isNaN(Date.parse(value)), "Ingresa una fecha válida.");

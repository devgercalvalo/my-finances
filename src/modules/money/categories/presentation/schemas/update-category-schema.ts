import { z } from "zod";

export const updateCategorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "El nombre es obligatorio.")
    .max(120, "Máximo 120 caracteres."),
  icon: z.string().trim().optional().or(z.literal("")),
  color: z.string().trim().optional().or(z.literal("")),
});

export type UpdateCategoryFormValues = z.infer<typeof updateCategorySchema>;

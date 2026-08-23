import { z } from "zod";
import { CATEGORY_TYPES } from "../../domain/category-type";

// docs/03-features/categories.md, sección 13.
export const createCategorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "El nombre es obligatorio.")
    .max(120, "Máximo 120 caracteres."),
  categoryType: z.enum(CATEGORY_TYPES, { message: "Selecciona un tipo válido." }),
  parentCategoryId: z.string().uuid().optional().or(z.literal("")),
  icon: z.string().trim().optional().or(z.literal("")),
  color: z.string().trim().optional().or(z.literal("")),
});

export type CreateCategoryFormValues = z.infer<typeof createCategorySchema>;

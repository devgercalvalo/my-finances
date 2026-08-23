import { z } from "zod";

// docs/03-features/categorization-rules.md, sección 4.
export const createRuleSchema = z.object({
  matchText: z
    .string()
    .trim()
    .min(1, "El texto a buscar es obligatorio.")
    .max(255, "Máximo 255 caracteres."),
  categoryId: z.string().uuid("Selecciona una categoría."),
});

export type CreateRuleFormValues = z.infer<typeof createRuleSchema>;

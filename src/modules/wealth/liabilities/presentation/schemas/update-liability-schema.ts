import { z } from "zod";
import { liabilityNameSchema, liabilityTypeSchema, optionalDateSchema } from "./shared";

export const updateLiabilitySchema = z.object({
  name: liabilityNameSchema,
  liabilityType: liabilityTypeSchema,
  description: z.string().trim().optional().or(z.literal("")),
  estimatedPayoffDate: optionalDateSchema,
});

export type UpdateLiabilityFormValues = z.infer<typeof updateLiabilitySchema>;

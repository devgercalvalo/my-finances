import { z } from "zod";
import {
  nonNegativeValueSchema,
  requiredDateSchema,
  valuationSourceSchema,
} from "./shared";

export const registerValuationSchema = z.object({
  valuationDate: requiredDateSchema,
  value: nonNegativeValueSchema,
  source: valuationSourceSchema,
  notes: z.string().trim().optional().or(z.literal("")),
});

export type RegisterValuationFormValues = z.infer<typeof registerValuationSchema>;

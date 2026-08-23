import { z } from "zod";
import {
  currencyCodeSchema,
  liabilityNameSchema,
  liabilityTypeSchema,
  nonNegativeBalanceSchema,
  optionalAssetIdSchema,
  optionalDateSchema,
  optionalNonNegativeAmountSchema,
  requiredDateSchema,
} from "./shared";

export const createLiabilitySchema = z.object({
  name: liabilityNameSchema,
  liabilityType: liabilityTypeSchema,
  currencyCode: currencyCodeSchema,
  description: z.string().trim().optional().or(z.literal("")),
  originalAmount: optionalNonNegativeAmountSchema,
  contractedOn: optionalDateSchema,
  estimatedPayoffDate: optionalDateSchema,
  initialBalance: nonNegativeBalanceSchema,
  initialBalanceDate: requiredDateSchema,
  relatedAssetId: optionalAssetIdSchema,
});

export type CreateLiabilityFormValues = z.infer<typeof createLiabilitySchema>;

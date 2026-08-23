import { z } from "zod";
import {
  assetNameSchema,
  assetTypeSchema,
  currencyCodeSchema,
  nonNegativeValueSchema,
  optionalNonNegativeValueSchema,
  pastOrTodayDateSchema,
  requiredDateSchema,
} from "./shared";

export const createAssetSchema = z.object({
  name: assetNameSchema,
  assetType: assetTypeSchema,
  currencyCode: currencyCodeSchema,
  description: z.string().trim().optional().or(z.literal("")),
  acquisitionDate: pastOrTodayDateSchema,
  acquisitionValue: optionalNonNegativeValueSchema,
  initialValue: nonNegativeValueSchema,
  initialValuationDate: requiredDateSchema,
});

export type CreateAssetFormValues = z.infer<typeof createAssetSchema>;

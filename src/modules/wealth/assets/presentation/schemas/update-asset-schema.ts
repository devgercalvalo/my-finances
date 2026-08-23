import { z } from "zod";
import { assetNameSchema, assetTypeSchema } from "./shared";

export const updateAssetSchema = z.object({
  name: assetNameSchema,
  assetType: assetTypeSchema,
  description: z.string().trim().optional().or(z.literal("")),
});

export type UpdateAssetFormValues = z.infer<typeof updateAssetSchema>;

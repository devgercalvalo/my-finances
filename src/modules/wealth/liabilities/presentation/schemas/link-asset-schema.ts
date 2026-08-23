import { z } from "zod";

export const linkAssetSchema = z.object({
  assetId: z.string().uuid("Selecciona un activo válido."),
});

export type LinkAssetFormValues = z.infer<typeof linkAssetSchema>;

import { describe, expect, it } from "vitest";
import { createAssetSchema } from "../presentation/schemas/create-asset-schema";

describe("createAssetSchema", () => {
  it("acepta un activo válido", () => {
    const result = createAssetSchema.safeParse({
      name: "Casa Familiar",
      assetType: "REAL_ESTATE",
      currencyCode: "mxn",
      description: "",
      acquisitionDate: "2019-03-10",
      acquisitionValue: "2800000.00",
      initialValue: "3250000.00",
      initialValuationDate: "2026-06-01",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      // toUpperCase() normaliza la moneda.
      expect(result.data.currencyCode).toBe("MXN");
    }
  });

  it("acepta un valor de cero (invariante: valor >= 0)", () => {
    const result = createAssetSchema.safeParse({
      name: "Activo sin valor",
      assetType: "OTHER",
      currencyCode: "MXN",
      initialValue: "0",
      initialValuationDate: "2026-01-01",
    });
    expect(result.success).toBe(true);
  });

  it("rechaza un valor negativo", () => {
    const result = createAssetSchema.safeParse({
      name: "Activo inválido",
      assetType: "OTHER",
      currencyCode: "MXN",
      initialValue: "-100",
      initialValuationDate: "2026-01-01",
    });
    expect(result.success).toBe(false);
  });

  it("rechaza un tipo de activo inválido", () => {
    const result = createAssetSchema.safeParse({
      name: "Activo",
      assetType: "CRYPTO",
      currencyCode: "MXN",
      initialValue: "100",
      initialValuationDate: "2026-01-01",
    });
    expect(result.success).toBe(false);
  });

  it("rechaza una fecha de adquisición futura", () => {
    const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 10);
    const result = createAssetSchema.safeParse({
      name: "Activo",
      assetType: "VEHICLE",
      currencyCode: "MXN",
      acquisitionDate: tomorrow,
      initialValue: "100",
      initialValuationDate: "2026-01-01",
    });
    expect(result.success).toBe(false);
  });
});

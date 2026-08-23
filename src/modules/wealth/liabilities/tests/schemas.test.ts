import { describe, expect, it } from "vitest";
import { createLiabilitySchema } from "../presentation/schemas/create-liability-schema";

describe("createLiabilitySchema", () => {
  it("acepta un pasivo válido", () => {
    const result = createLiabilitySchema.safeParse({
      name: "Hipoteca — Casa Familiar",
      liabilityType: "MORTGAGE",
      currencyCode: "MXN",
      originalAmount: "2000000.00",
      contractedOn: "2019-03-10",
      estimatedPayoffDate: "2039-03-10",
      initialBalance: "1900000.00",
      initialBalanceDate: "2026-08-01",
      relatedAssetId: "",
    });
    expect(result.success).toBe(true);
  });

  it("acepta un saldo de cero (RN-LIA-003: >= 0)", () => {
    const result = createLiabilitySchema.safeParse({
      name: "Préstamo liquidado",
      liabilityType: "PERSONAL_LOAN",
      currencyCode: "MXN",
      initialBalance: "0",
      initialBalanceDate: "2026-08-01",
    });
    expect(result.success).toBe(true);
  });

  it("rechaza un saldo negativo", () => {
    const result = createLiabilitySchema.safeParse({
      name: "Préstamo inválido",
      liabilityType: "PERSONAL_LOAN",
      currencyCode: "MXN",
      initialBalance: "-100",
      initialBalanceDate: "2026-08-01",
    });
    expect(result.success).toBe(false);
  });

  it("rechaza un tipo de pasivo inválido", () => {
    const result = createLiabilitySchema.safeParse({
      name: "Préstamo",
      liabilityType: "CREDIT_CARD",
      currencyCode: "MXN",
      initialBalance: "100",
      initialBalanceDate: "2026-08-01",
    });
    expect(result.success).toBe(false);
  });
});

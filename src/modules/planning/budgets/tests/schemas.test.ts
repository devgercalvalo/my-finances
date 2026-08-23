import { describe, expect, it } from "vitest";
import { createBudgetSchema } from "../presentation/schemas/create-budget-schema";

const validCategoryId = "3fa85f64-5717-4562-b3fc-2c963f66afa6";

describe("createBudgetSchema", () => {
  it("acepta un presupuesto válido", () => {
    const result = createBudgetSchema.safeParse({
      name: "Alimentación",
      categoryIds: [validCategoryId],
      period: "2026-08",
      amount: "8000.00",
      warningPercentage: "80",
    });
    expect(result.success).toBe(true);
  });

  it("rechaza sin categorías (RN-BUD-002)", () => {
    const result = createBudgetSchema.safeParse({
      name: "Alimentación",
      categoryIds: [],
      period: "2026-08",
      amount: "8000.00",
      warningPercentage: "80",
    });
    expect(result.success).toBe(false);
  });

  it("rechaza un monto igual a cero", () => {
    const result = createBudgetSchema.safeParse({
      name: "Alimentación",
      categoryIds: [validCategoryId],
      period: "2026-08",
      amount: "0",
      warningPercentage: "80",
    });
    expect(result.success).toBe(false);
  });

  it("rechaza un periodo con formato inválido", () => {
    const result = createBudgetSchema.safeParse({
      name: "Alimentación",
      categoryIds: [validCategoryId],
      period: "agosto-2026",
      amount: "8000.00",
      warningPercentage: "80",
    });
    expect(result.success).toBe(false);
  });

  it("rechaza un porcentaje de alerta fuera de 1-100", () => {
    expect(
      createBudgetSchema.safeParse({
        name: "Alimentación",
        categoryIds: [validCategoryId],
        period: "2026-08",
        amount: "8000.00",
        warningPercentage: "0",
      }).success,
    ).toBe(false);

    expect(
      createBudgetSchema.safeParse({
        name: "Alimentación",
        categoryIds: [validCategoryId],
        period: "2026-08",
        amount: "8000.00",
        warningPercentage: "150",
      }).success,
    ).toBe(false);
  });
});

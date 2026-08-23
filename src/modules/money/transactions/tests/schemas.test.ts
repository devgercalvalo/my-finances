import { describe, expect, it } from "vitest";
import { registerIncomeSchema } from "../presentation/schemas/register-income-schema";
import { registerTransferSchema } from "../presentation/schemas/register-transfer-schema";
import { registerAdjustmentSchema } from "../presentation/schemas/register-adjustment-schema";

const validAccountId = "3fa85f64-5717-4562-b3fc-2c963f66afa6";
const validAccountId2 = "9b2e6f1a-4c3d-4a2b-8f1e-7d6c5b4a3f21";

describe("registerIncomeSchema", () => {
  it("acepta un ingreso válido sin categoría", () => {
    const result = registerIncomeSchema.safeParse({
      accountId: validAccountId,
      amount: "1000.00",
      operationDate: "2026-01-01",
      description: "Nómina",
      categoryId: "",
    });
    expect(result.success).toBe(true);
  });

  it("rechaza un monto en cero o negativo (docs/03-features/transactions.md, sección 13)", () => {
    expect(
      registerIncomeSchema.safeParse({
        accountId: validAccountId,
        amount: "0",
        operationDate: "2026-01-01",
        description: "Nómina",
      }).success,
    ).toBe(false);

    expect(
      registerIncomeSchema.safeParse({
        accountId: validAccountId,
        amount: "-100",
        operationDate: "2026-01-01",
        description: "Nómina",
      }).success,
    ).toBe(false);
  });

  it("rechaza una fecha futura", () => {
    const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 10);
    const result = registerIncomeSchema.safeParse({
      accountId: validAccountId,
      amount: "100",
      operationDate: tomorrow,
      description: "Nómina",
    });
    expect(result.success).toBe(false);
  });

  it("rechaza una descripción vacía", () => {
    const result = registerIncomeSchema.safeParse({
      accountId: validAccountId,
      amount: "100",
      operationDate: "2026-01-01",
      description: "",
    });
    expect(result.success).toBe(false);
  });
});

describe("registerTransferSchema", () => {
  it("acepta una transferencia válida", () => {
    const result = registerTransferSchema.safeParse({
      sourceAccountId: validAccountId,
      destinationAccountId: validAccountId2,
      amount: "500.00",
      operationDate: "2026-01-01",
      description: "Transferencia BBVA a Nu",
    });
    expect(result.success).toBe(true);
  });

  it("no tiene campo de categoría (RN-TXN-005)", () => {
    expect("categoryId" in registerTransferSchema.shape).toBe(false);
  });
});

describe("registerAdjustmentSchema", () => {
  it("acepta un monto negativo", () => {
    const result = registerAdjustmentSchema.safeParse({
      accountId: validAccountId,
      amount: "-500.00",
      operationDate: "2026-01-01",
      description: "Corrección",
    });
    expect(result.success).toBe(true);
  });

  it("rechaza un monto igual a cero", () => {
    const result = registerAdjustmentSchema.safeParse({
      accountId: validAccountId,
      amount: "0",
      operationDate: "2026-01-01",
      description: "Corrección",
    });
    expect(result.success).toBe(false);
  });
});

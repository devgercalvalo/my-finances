import { describe, expect, it } from "vitest";
import { createGoalSchema } from "../presentation/schemas/create-goal-schema";
import { registerContributionSchema } from "../presentation/schemas/register-contribution-schema";

const validTransactionId = "3fa85f64-5717-4562-b3fc-2c963f66afa6";

describe("createGoalSchema", () => {
  it("acepta una meta válida", () => {
    const result = createGoalSchema.safeParse({
      name: "Fondo de emergencia",
      description: "",
      goalType: "EMERGENCY_FUND",
      targetAmount: "300000.00",
      targetDate: "2027-06-30",
      priority: "HIGH",
    });
    expect(result.success).toBe(true);
  });

  it("rechaza un monto objetivo igual a cero (RN-GOL-002)", () => {
    const result = createGoalSchema.safeParse({
      name: "Meta inválida",
      description: "",
      goalType: "GENERAL",
      targetAmount: "0",
      targetDate: "2027-06-30",
      priority: "MEDIUM",
    });
    expect(result.success).toBe(false);
  });

  it("rechaza un tipo o prioridad inválidos", () => {
    expect(
      createGoalSchema.safeParse({
        name: "Meta",
        description: "",
        goalType: "INVALID",
        targetAmount: "100",
        targetDate: "2027-06-30",
        priority: "MEDIUM",
      }).success,
    ).toBe(false);

    expect(
      createGoalSchema.safeParse({
        name: "Meta",
        description: "",
        goalType: "GENERAL",
        targetAmount: "100",
        targetDate: "2027-06-30",
        priority: "URGENT",
      }).success,
    ).toBe(false);
  });
});

describe("registerContributionSchema", () => {
  it("acepta una aportación válida", () => {
    const result = registerContributionSchema.safeParse({
      transactionId: validTransactionId,
      amount: "10000.00",
      contributionDate: "2026-08-15",
    });
    expect(result.success).toBe(true);
  });

  it("rechaza un monto igual a cero", () => {
    const result = registerContributionSchema.safeParse({
      transactionId: validTransactionId,
      amount: "0",
      contributionDate: "2026-08-15",
    });
    expect(result.success).toBe(false);
  });
});

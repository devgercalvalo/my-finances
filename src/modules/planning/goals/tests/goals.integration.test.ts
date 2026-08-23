/**
 * Prueba de integración: requiere el stack local de Supabase corriendo
 * (`pnpm supabase:start`). Ver
 * ../../budgets/tests/budgets.integration.test.ts para el patrón de
 * limpieza (financial_*.user_id usa ON DELETE RESTRICT; `financial_goals`
 * también, y `goal_contributions` se limpia antes por su propia FK).
 */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createClient } from "@supabase/supabase-js";
import { and, eq, isNotNull } from "drizzle-orm";
import { db } from "@/infrastructure/database/client";
import {
  financialAccounts,
  financialCategories,
  financialGoals,
  financialMovements,
  financialTransactions,
  goalContributions,
} from "@/infrastructure/database/schema";
import { createAccount } from "@/modules/money/accounts/application/create-account";
import { registerIncome } from "@/modules/money/transactions/application/register-income";
import { createGoal } from "../application/create-goal";
import { listGoals } from "../application/list-goals";
import { getGoalDetail } from "../application/get-goal-detail";
import { updateGoal } from "../application/update-goal";
import { registerContribution } from "../application/register-contribution";
import { pauseGoal } from "../application/pause-goal";
import { reactivateGoal } from "../application/reactivate-goal";
import { completeGoal } from "../application/complete-goal";
import { cancelGoal } from "../application/cancel-goal";

const admin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
);

const OTHER_USER_ID = "00000000-0000-0000-0000-000000000000";
const today = new Date().toISOString().slice(0, 10);
const futureDate = "2027-06-30";

let testUserId: string;

describe("Goals", () => {
  beforeAll(async () => {
    const { data, error } = await admin.auth.admin.createUser({
      email: `test-goals-${Date.now()}@example.com`,
      password: "test-password-123",
      email_confirm: true,
    });

    if (error || !data.user) {
      throw error ?? new Error("No se pudo crear el usuario de prueba.");
    }

    testUserId = data.user.id;
  });

  afterAll(async () => {
    if (testUserId) {
      await db.delete(goalContributions).where(eq(goalContributions.userId, testUserId));
      await db.delete(financialGoals).where(eq(financialGoals.userId, testUserId));
      await db
        .delete(financialMovements)
        .where(eq(financialMovements.userId, testUserId));
      await db
        .delete(financialTransactions)
        .where(
          and(
            eq(financialTransactions.userId, testUserId),
            isNotNull(financialTransactions.reversedTransactionId),
          ),
        );
      await db
        .delete(financialTransactions)
        .where(eq(financialTransactions.userId, testUserId));
      await db.delete(financialAccounts).where(eq(financialAccounts.userId, testUserId));
      await db
        .delete(financialCategories)
        .where(eq(financialCategories.userId, testUserId));
      const { error } = await admin.auth.admin.deleteUser(testUserId);
      if (error) {
        throw error;
      }
    }
  });

  it("crea una meta con progreso en $0 (CA-GOL-001)", async () => {
    const { goalId } = await createGoal(testUserId, {
      name: "Fondo de emergencia",
      goalType: "EMERGENCY_FUND",
      targetAmount: "300000.00",
      targetDate: futureDate,
      priority: "HIGH",
    });

    const detail = await getGoalDetail(testUserId, goalId);
    expect(detail?.accumulatedAmount).toBe("0.0000");
    expect(detail?.progressPercentage).toBe(0);
    expect(detail?.status).toBe("ACTIVE");
  });

  it("registra una aportación vinculada a una transacción real y actualiza el progreso (CA-GOL-002, CA-GOL-003)", async () => {
    const { accountId } = await createAccount(testUserId, {
      name: "Cuenta meta",
      accountType: "BANK_ACCOUNT",
      currencyCode: "MXN",
    });
    const income = await registerIncome(testUserId, {
      accountId,
      amount: "10000.00",
      operationDate: today,
      description: "Nómina extra",
    });
    if (!income.ok) throw new Error("setup falló");

    const { goalId } = await createGoal(testUserId, {
      name: "Viaje Japón",
      targetAmount: "50000.00",
      targetDate: futureDate,
    });

    const contribution = await registerContribution(testUserId, goalId, {
      transactionId: income.value.transactionId,
      amount: "8000.00",
      contributionDate: today,
    });
    expect(contribution.ok).toBe(true);

    const detail = await getGoalDetail(testUserId, goalId);
    expect(detail?.accumulatedAmount).toBe("8000.0000");
    expect(detail?.progressPercentage).toBeCloseTo(16, 0);
    expect(detail?.contributions[0]?.transactionId).toBe(income.value.transactionId);
  });

  it("rechaza una aportación que supera el monto disponible de la transacción (RN-GOL-006, CA-GOL-007)", async () => {
    const { accountId } = await createAccount(testUserId, {
      name: "Cuenta límite",
      accountType: "BANK_ACCOUNT",
      currencyCode: "MXN",
    });
    const income = await registerIncome(testUserId, {
      accountId,
      amount: "1000.00",
      operationDate: today,
      description: "Ingreso pequeño",
    });
    if (!income.ok) throw new Error("setup falló");

    const { goalId } = await createGoal(testUserId, {
      name: "Meta límite",
      targetAmount: "5000.00",
      targetDate: futureDate,
    });

    const result = await registerContribution(testUserId, goalId, {
      transactionId: income.value.transactionId,
      amount: "1500.00",
      contributionDate: today,
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.code).toBe("AMOUNT_EXCEEDS_TRANSACTION");
    }
  });

  it("una misma transacción puede respaldar aportaciones a varias metas sin superar su monto disponible", async () => {
    const { accountId } = await createAccount(testUserId, {
      name: "Cuenta compartida",
      accountType: "BANK_ACCOUNT",
      currencyCode: "MXN",
    });
    const income = await registerIncome(testUserId, {
      accountId,
      amount: "10000.00",
      operationDate: today,
      description: "Ingreso compartido",
    });
    if (!income.ok) throw new Error("setup falló");

    const goalA = await createGoal(testUserId, {
      name: "Meta A",
      targetAmount: "20000.00",
      targetDate: futureDate,
    });
    const goalB = await createGoal(testUserId, {
      name: "Meta B",
      targetAmount: "20000.00",
      targetDate: futureDate,
    });

    const first = await registerContribution(testUserId, goalA.goalId, {
      transactionId: income.value.transactionId,
      amount: "6000.00",
      contributionDate: today,
    });
    expect(first.ok).toBe(true);

    const second = await registerContribution(testUserId, goalB.goalId, {
      transactionId: income.value.transactionId,
      amount: "4000.00",
      contributionDate: today,
    });
    expect(second.ok).toBe(true);

    // 6000 + 4000 = 10000, exactamente el disponible: la siguiente ya no cabe.
    const third = await registerContribution(testUserId, goalA.goalId, {
      transactionId: income.value.transactionId,
      amount: "0.01",
      contributionDate: today,
    });
    expect(third.ok).toBe(false);
  });

  it("rechaza una aportación con moneda distinta a la de la meta", async () => {
    const { accountId } = await createAccount(testUserId, {
      name: "Cuenta USD",
      accountType: "BANK_ACCOUNT",
      currencyCode: "USD",
    });
    const income = await registerIncome(testUserId, {
      accountId,
      amount: "500.00",
      operationDate: today,
      description: "Ingreso en dólares",
    });
    if (!income.ok) throw new Error("setup falló");

    // createGoal siempre usa DEFAULT_GOAL_CURRENCY (MXN).
    const { goalId } = await createGoal(testUserId, {
      name: "Meta en pesos",
      targetAmount: "1000.00",
      targetDate: futureDate,
    });

    const result = await registerContribution(testUserId, goalId, {
      transactionId: income.value.transactionId,
      amount: "100.00",
      contributionDate: today,
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.code).toBe("CURRENCY_MISMATCH");
    }
  });

  it("rechaza una aportación respaldada por una transacción ajena o inexistente", async () => {
    const { goalId } = await createGoal(testUserId, {
      name: "Meta sin respaldo",
      targetAmount: "1000.00",
      targetDate: futureDate,
    });

    const result = await registerContribution(testUserId, goalId, {
      transactionId: "00000000-0000-0000-0000-000000000001",
      amount: "100.00",
      contributionDate: today,
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.code).toBe("TRANSACTION_NOT_FOUND");
    }
  });

  it("edita una meta sin alterar sus aportaciones (docs/04-api/goals.md, sección 5)", async () => {
    const { goalId } = await createGoal(testUserId, {
      name: "Nombre original",
      targetAmount: "1000.00",
      targetDate: futureDate,
    });

    const updateResult = await updateGoal(testUserId, goalId, {
      name: "Nombre editado",
      targetAmount: "2000.00",
      targetDate: "2028-01-01",
      priority: "CRITICAL",
    });
    expect(updateResult.ok).toBe(true);

    const detail = await getGoalDetail(testUserId, goalId);
    expect(detail?.name).toBe("Nombre editado");
    expect(detail?.targetAmount).toBe("2000.0000");
    expect(detail?.priority).toBe("CRITICAL");
  });

  it("pausa, reactiva, completa y cancela una meta (CA-GOL-004, CA-GOL-005)", async () => {
    const { goalId } = await createGoal(testUserId, {
      name: "Meta de estados",
      targetAmount: "1000.00",
      targetDate: futureDate,
    });

    expect((await pauseGoal(testUserId, goalId)).ok).toBe(true);
    expect((await getGoalDetail(testUserId, goalId))?.status).toBe("PAUSED");

    const activeOnly = await listGoals(testUserId, { status: "ACTIVE" });
    expect(activeOnly.find((g) => g.goalId === goalId)).toBeUndefined();

    expect((await reactivateGoal(testUserId, goalId)).ok).toBe(true);
    expect((await getGoalDetail(testUserId, goalId))?.status).toBe("ACTIVE");

    expect((await completeGoal(testUserId, goalId)).ok).toBe(true);
    expect((await getGoalDetail(testUserId, goalId))?.status).toBe("COMPLETED");

    // Una meta completada también puede cancelarse en este dominio simple
    // (no hay una regla explícita que lo impida); se usa solo para
    // ejercitar cancelGoal de punta a punta.
    expect((await cancelGoal(testUserId, goalId)).ok).toBe(true);
    expect((await getGoalDetail(testUserId, goalId))?.status).toBe("CANCELLED");
  });

  it("una meta solo es visible para su propietario (RN-GOL-010)", async () => {
    const { goalId } = await createGoal(testUserId, {
      name: "Meta privada",
      targetAmount: "1000.00",
      targetDate: futureDate,
    });

    const ownDetail = await getGoalDetail(testUserId, goalId);
    expect(ownDetail).not.toBeNull();

    const otherDetail = await getGoalDetail(OTHER_USER_ID, goalId);
    expect(otherDetail).toBeNull();
  });
});

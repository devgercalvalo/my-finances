/**
 * Prueba de integración: requiere el stack local de Supabase corriendo
 * (`pnpm supabase:start`). Ver
 * ../../../money/accounts/tests/accounts.integration.test.ts para el
 * patrón de limpieza (financial_*.user_id usa ON DELETE RESTRICT).
 */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createClient } from "@supabase/supabase-js";
import { eq } from "drizzle-orm";
import { db } from "@/infrastructure/database/client";
import {
  financialAccounts,
  financialCategories,
  financialMovements,
  financialTransactions,
} from "@/infrastructure/database/schema";
import { createAccount } from "@/modules/money/accounts/application/create-account";
import { createCategory } from "@/modules/money/categories/application/create-category";
import { registerExpense } from "@/modules/money/transactions/application/register-expense";
import { registerIncome } from "@/modules/money/transactions/application/register-income";
import { currentPeriod, previousPeriod } from "@/shared/dates/month-period";
import { getMonthlyComparison } from "../application/get-monthly-comparison";

const admin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
);

const period = currentPeriod();
const previous = previousPeriod(period);
const today = `${period}-15`;
const lastMonthDay = `${previous}-15`;

let testUserId: string;
let alimentacionId: string;
let transporteId: string;

describe("Monthly comparison", () => {
  beforeAll(async () => {
    const { data, error } = await admin.auth.admin.createUser({
      email: `test-monthly-comparison-${Date.now()}@example.com`,
      password: "test-password-123",
      email_confirm: true,
    });
    if (error || !data.user) {
      throw error ?? new Error("No se pudo crear el usuario de prueba.");
    }
    testUserId = data.user.id;

    const account = await createAccount(testUserId, {
      name: "Cuenta comparativo",
      accountType: "BANK_ACCOUNT",
      currencyCode: "MXN",
    });

    const alimentacion = await createCategory(testUserId, {
      name: `Alimentación ${Date.now()}`,
      categoryType: "EXPENSE",
    });
    if (!alimentacion.ok) throw new Error("no se pudo crear categoría");
    alimentacionId = alimentacion.value.categoryId;

    const transporte = await createCategory(testUserId, {
      name: `Transporte ${Date.now()}`,
      categoryType: "EXPENSE",
    });
    if (!transporte.ok) throw new Error("no se pudo crear categoría");
    transporteId = transporte.value.categoryId;

    // Mes actual: ingreso $20,000, gastos $3,000 (Alimentación) + $2,000 (Transporte).
    await registerIncome(testUserId, {
      accountId: account.accountId,
      amount: "20000.00",
      operationDate: today,
      description: "Salario",
    });
    await registerExpense(testUserId, {
      accountId: account.accountId,
      amount: "3000.00",
      operationDate: today,
      description: "Súper",
      categoryId: alimentacionId,
    });
    await registerExpense(testUserId, {
      accountId: account.accountId,
      amount: "2000.00",
      operationDate: today,
      description: "Gasolina",
      categoryId: transporteId,
    });

    // Mes anterior: ingreso $15,000, gasto $2,000 (solo Alimentación, nada de Transporte).
    await registerIncome(testUserId, {
      accountId: account.accountId,
      amount: "15000.00",
      operationDate: lastMonthDay,
      description: "Salario",
    });
    await registerExpense(testUserId, {
      accountId: account.accountId,
      amount: "2000.00",
      operationDate: lastMonthDay,
      description: "Súper",
      categoryId: alimentacionId,
    });
  });

  afterAll(async () => {
    if (testUserId) {
      await db
        .delete(financialMovements)
        .where(eq(financialMovements.userId, testUserId));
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

  it("calcula la variación de ingresos, gastos y ahorro contra el mes anterior (CA-CMP-001)", async () => {
    const result = await getMonthlyComparison(testUserId, period);

    expect(result.period).toBe(period);
    expect(result.previousPeriod).toBe(previous);

    expect(result.income.current).toBe("20000.0000");
    expect(result.income.previous).toBe("15000.0000");
    expect(result.income.variationPercentage).toBe(33);

    expect(result.expense.current).toBe("5000.0000");
    expect(result.expense.previous).toBe("2000.0000");
    expect(result.expense.variationPercentage).toBe(150);

    expect(result.savings.current).toBe("15000.0000");
    expect(result.savings.previous).toBe("13000.0000");
  });

  it("reporta 'sin dato' cuando la categoría no tuvo gasto el mes anterior (RN-CMP-004, CA-CMP-003)", async () => {
    const result = await getMonthlyComparison(testUserId, period);

    const alimentacion = result.topCategories.find(
      (category) => category.categoryId === alimentacionId,
    );
    expect(alimentacion?.current).toBe("3000.0000");
    expect(alimentacion?.previous).toBe("2000.0000");
    expect(alimentacion?.variationPercentage).toBe(50);

    const transporte = result.topCategories.find(
      (category) => category.categoryId === transporteId,
    );
    expect(transporte?.current).toBe("2000.0000");
    expect(transporte?.previous).toBe("0.0000");
    expect(transporte?.variationPercentage).toBeNull();
  });
});

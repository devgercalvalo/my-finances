/**
 * Prueba de integración: requiere el stack local de Supabase corriendo
 * (`pnpm supabase:start`). Ver
 * ../../../money/accounts/tests/accounts.integration.test.ts para el
 * patrón de limpieza (financial_*.user_id usa ON DELETE RESTRICT).
 *
 * Cada `it()` crea y limpia su propio usuario en `afterEach` — mismo
 * criterio que financial-health.integration.test.ts.
 */
import { afterEach, describe, expect, it } from "vitest";
import { createClient } from "@supabase/supabase-js";
import { and, eq, isNotNull } from "drizzle-orm";
import { db } from "@/infrastructure/database/client";
import {
  budgets,
  financialAccounts,
  financialCategories,
  financialMovements,
  financialTransactions,
} from "@/infrastructure/database/schema";
import { createAccount } from "@/modules/money/accounts/application/create-account";
import { createCategory } from "@/modules/money/categories/application/create-category";
import { registerExpense } from "@/modules/money/transactions/application/register-expense";
import { registerIncome } from "@/modules/money/transactions/application/register-income";
import { createBudget } from "@/modules/planning/budgets/application/create-budget";
import { currentPeriod } from "@/shared/dates/month-period";
import { getAlerts } from "../application/get-alerts";

const admin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
);

const period = currentPeriod();
const today = new Date().toISOString().slice(0, 10);

let currentTestUserId: string | undefined;

afterEach(async () => {
  if (currentTestUserId) {
    await db.delete(budgets).where(eq(budgets.userId, currentTestUserId));
    await db
      .delete(financialMovements)
      .where(eq(financialMovements.userId, currentTestUserId));
    await db
      .delete(financialTransactions)
      .where(
        and(
          eq(financialTransactions.userId, currentTestUserId),
          isNotNull(financialTransactions.reversedTransactionId),
        ),
      );
    await db
      .delete(financialTransactions)
      .where(eq(financialTransactions.userId, currentTestUserId));
    await db
      .delete(financialAccounts)
      .where(eq(financialAccounts.userId, currentTestUserId));
    await db
      .delete(financialCategories)
      .where(eq(financialCategories.userId, currentTestUserId));
    const { error } = await admin.auth.admin.deleteUser(currentTestUserId);
    if (error) {
      throw error;
    }
    currentTestUserId = undefined;
  }
});

async function createTestUser(label: string): Promise<string> {
  const { data, error } = await admin.auth.admin.createUser({
    email: `test-alerts-${label}-${Date.now()}@example.com`,
    password: "test-password-123",
    email_confirm: true,
  });
  if (error || !data.user) {
    throw error ?? new Error("No se pudo crear el usuario de prueba.");
  }
  currentTestUserId = data.user.id;
  return data.user.id;
}

describe("Alerts", () => {
  it("sin ninguna condición activa, no hay alertas (RN-ALT-004)", async () => {
    const userId = await createTestUser("empty");
    const alerts = await getAlerts(userId);
    expect(alerts).toHaveLength(0);
  });

  it("genera una alerta de advertencia cuando un presupuesto llega a su warningPercentage (RN-ALT-002, CA-ALT-001)", async () => {
    const userId = await createTestUser("budget-warning");

    const category = await createCategory(userId, {
      name: `Alertas ${Date.now()}`,
      categoryType: "EXPENSE",
    });
    if (!category.ok) throw new Error("no se pudo crear categoría");
    const account = await createAccount(userId, {
      name: "Cuenta alertas",
      accountType: "BANK_ACCOUNT",
      currencyCode: "MXN",
    });
    const created = await createBudget(userId, {
      name: "Presupuesto alertas",
      categoryIds: [category.value.categoryId],
      period,
      amount: "1000.00",
      warningPercentage: 80,
    });
    if (!created.ok) throw new Error("no se pudo crear presupuesto");

    // Ingreso alto para que la salud financiera se mantenga sana y la
    // única alerta generada sea la del presupuesto (no una segunda por
    // fondo de emergencia bajo).
    await registerIncome(userId, {
      accountId: account.accountId,
      amount: "20000.00",
      operationDate: today,
      description: "Salario",
    });
    // 85% del límite: entra en advertencia, no en excedido.
    await registerExpense(userId, {
      accountId: account.accountId,
      amount: "850.00",
      operationDate: today,
      description: "Gasto",
      categoryId: category.value.categoryId,
    });

    const alerts = await getAlerts(userId);
    expect(alerts).toHaveLength(1);
    expect(alerts[0]?.source).toBe("BUDGET");
    expect(alerts[0]?.severity).toBe("warning");
  });

  it("un presupuesto excedido genera una sola alerta crítica, nunca dos (RN-ALT-002)", async () => {
    const userId = await createTestUser("budget-exceeded");

    const category = await createCategory(userId, {
      name: `Alertas excedido ${Date.now()}`,
      categoryType: "EXPENSE",
    });
    if (!category.ok) throw new Error("no se pudo crear categoría");
    const account = await createAccount(userId, {
      name: "Cuenta alertas 2",
      accountType: "BANK_ACCOUNT",
      currencyCode: "MXN",
    });
    const created = await createBudget(userId, {
      name: "Presupuesto excedido",
      categoryIds: [category.value.categoryId],
      period,
      amount: "1000.00",
      warningPercentage: 80,
    });
    if (!created.ok) throw new Error("no se pudo crear presupuesto");

    await registerExpense(userId, {
      accountId: account.accountId,
      amount: "1200.00",
      operationDate: today,
      description: "Gasto",
      categoryId: category.value.categoryId,
    });

    const alerts = await getAlerts(userId);
    const budgetAlerts = alerts.filter((alert) => alert.source === "BUDGET");
    expect(budgetAlerts).toHaveLength(1);
    expect(budgetAlerts[0]?.severity).toBe("critical");
  });
});

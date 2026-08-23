/**
 * Prueba de integración: requiere el stack local de Supabase corriendo
 * (`pnpm supabase:start`), igual que
 * ../../../money/transactions/tests/transactions.integration.test.ts.
 */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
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
import { registerIncome } from "@/modules/money/transactions/application/register-income";
import { registerExpense } from "@/modules/money/transactions/application/register-expense";
import { registerTransfer } from "@/modules/money/transactions/application/register-transfer";
import { registerCreditCardPayment } from "@/modules/money/transactions/application/register-credit-card-payment";
import { reverseTransaction } from "@/modules/money/transactions/application/reverse-transaction";
import { createCategory } from "@/modules/money/categories/application/create-category";
import { createBudget } from "@/modules/planning/budgets/application/create-budget";
import { getDashboard } from "../application/get-monthly-dashboard";

const admin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
);

let testUserId: string;
const currentPeriod = new Date().toISOString().slice(0, 7);
const today = new Date().toISOString().slice(0, 10);

describe("Dashboard (modelo de lectura de Insights)", () => {
  beforeAll(async () => {
    const { data, error } = await admin.auth.admin.createUser({
      email: `test-dashboard-${Date.now()}@example.com`,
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
      await db.delete(budgets).where(eq(budgets.userId, testUserId));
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

  it("sin cuentas: totales en cero y arreglos vacíos (RN-DASH-008)", async () => {
    // Usuario recién creado en este describe, sin cuentas propias todavía
    // en este primer test (los siguientes tests le crean cuentas).
    const freshUser = await admin.auth.admin.createUser({
      email: `test-dashboard-empty-${Date.now()}@example.com`,
      password: "test-password-123",
      email_confirm: true,
    });
    if (freshUser.error || !freshUser.data.user) throw freshUser.error;
    const emptyUserId = freshUser.data.user.id;

    const dashboard = await getDashboard(emptyUserId);

    expect(dashboard.accounts).toEqual([]);
    expect(dashboard.summary.income).toBe("0.0000");
    expect(dashboard.summary.expense).toBe("0.0000");
    expect(dashboard.financialState.availableBalance).toBe("0.0000");
    expect(dashboard.topCategories).toEqual([]);
    expect(dashboard.recentTransactions).toEqual([]);
    expect(dashboard.budgets).toEqual([]);

    await admin.auth.admin.deleteUser(emptyUserId);
  });

  it("calcula ingresos, gastos y ahorro del mes excluyendo transferencias y pagos de tarjeta (CA-DASH-003, CA-DASH-006, CA-DASH-007)", async () => {
    const { accountId: bank } = await createAccount(testUserId, {
      name: "BBVA Dashboard",
      accountType: "BANK_ACCOUNT",
      currencyCode: "MXN",
    });
    const { accountId: wallet } = await createAccount(testUserId, {
      name: "Nu Dashboard",
      accountType: "DIGITAL_WALLET",
      currencyCode: "MXN",
    });
    const { accountId: creditCard } = await createAccount(testUserId, {
      name: "HSBC Dashboard",
      accountType: "CREDIT_CARD",
      currencyCode: "MXN",
    });

    await registerIncome(testUserId, {
      accountId: bank,
      amount: "10000.00",
      operationDate: today,
      description: "Nómina dashboard",
    });
    await registerExpense(testUserId, {
      accountId: bank,
      amount: "2000.00",
      operationDate: today,
      description: "Súper dashboard",
    });
    // Ninguna de estas dos debe afectar el resumen de ingresos/gastos.
    await registerTransfer(testUserId, {
      sourceAccountId: bank,
      destinationAccountId: wallet,
      amount: "1000.00",
      operationDate: today,
      description: "Transferencia dashboard",
    });
    await registerExpense(testUserId, {
      accountId: creditCard,
      amount: "500.00",
      operationDate: today,
      description: "Compra con tarjeta dashboard",
    });
    await registerCreditCardPayment(testUserId, {
      sourceAccountId: bank,
      creditCardAccountId: creditCard,
      amount: "500.00",
      operationDate: today,
      description: "Pago tarjeta dashboard",
    });

    const dashboard = await getDashboard(testUserId, currentPeriod);

    // Gastos = 2000 (súper) + 500 (compra con tarjeta, sí es EXPENSE) = 2500.
    expect(dashboard.summary.income).toBe("10000.0000");
    expect(dashboard.summary.expense).toBe("2500.0000");
    expect(dashboard.summary.savings).toBe("7500.0000");
  });

  it("una transacción revertida deja de contar en el resumen (RN-DASH-006)", async () => {
    const { accountId } = await createAccount(testUserId, {
      name: "Cuenta para reversa dashboard",
      accountType: "CASH",
      currencyCode: "MXN",
    });

    const before = await getDashboard(testUserId, currentPeriod);
    const registered = await registerIncome(testUserId, {
      accountId,
      amount: "777.00",
      operationDate: today,
      description: "Ingreso a revertir dashboard",
    });
    if (!registered.ok) throw new Error("setup falló");

    const afterRegister = await getDashboard(testUserId, currentPeriod);
    expect(Number(afterRegister.summary.income)).toBeCloseTo(
      Number(before.summary.income) + 777,
      4,
    );

    await reverseTransaction(testUserId, registered.value.transactionId);

    const afterReverse = await getDashboard(testUserId, currentPeriod);
    // La reversa neutraliza el ingreso original: vuelve al total previo.
    expect(afterReverse.summary.income).toBe(before.summary.income);
  });

  it("agrega gastos por categoría con porcentaje del total (CA-DASH-003)", async () => {
    const { accountId } = await createAccount(testUserId, {
      name: "Cuenta categorías dashboard",
      accountType: "BANK_ACCOUNT",
      currencyCode: "MXN",
    });
    const category = await createCategory(testUserId, {
      name: `Transporte Dashboard ${Date.now()}`,
      categoryType: "EXPENSE",
    });
    if (!category.ok) throw new Error("no se pudo crear categoría");

    await registerExpense(testUserId, {
      accountId,
      amount: "300.00",
      operationDate: today,
      description: "Gasto categorizado dashboard",
      categoryId: category.value.categoryId,
    });

    const dashboard = await getDashboard(testUserId, currentPeriod);
    const found = dashboard.topCategories.find(
      (item) => item.categoryId === category.value.categoryId,
    );
    expect(found).toBeDefined();
    expect(found?.amount).toBe("300.0000");
    expect(found?.percentage).toBeGreaterThan(0);
  });

  it("incluye los presupuestos activos del mes, priorizando el más cerca de excederse (docs/03-features/dashboard.md, sección 17)", async () => {
    const { accountId } = await createAccount(testUserId, {
      name: "Cuenta presupuestos dashboard",
      accountType: "BANK_ACCOUNT",
      currencyCode: "MXN",
    });
    const category = await createCategory(testUserId, {
      name: `Presupuesto dashboard ${Date.now()}`,
      categoryType: "EXPENSE",
    });
    if (!category.ok) throw new Error("no se pudo crear categoría");

    const budget = await createBudget(testUserId, {
      name: "Presupuesto dashboard",
      categoryIds: [category.value.categoryId],
      period: currentPeriod,
      amount: "1000.00",
      warningPercentage: 80,
    });
    if (!budget.ok) throw new Error("no se pudo crear presupuesto");

    await registerExpense(testUserId, {
      accountId,
      amount: "900.00",
      operationDate: today,
      description: "Gasto que acerca al límite",
      categoryId: category.value.categoryId,
    });

    const dashboard = await getDashboard(testUserId, currentPeriod);
    expect(dashboard.budgets[0]?.budgetId).toBe(budget.value.budgetId);
    expect(dashboard.budgets[0]?.consumedPercentage).toBeCloseTo(90, 0);
  });

  it("solo se agregan movimientos dentro del periodo consultado (RN-DASH-001)", async () => {
    const { accountId } = await createAccount(testUserId, {
      name: "Cuenta periodo dashboard",
      accountType: "CASH",
      currencyCode: "MXN",
    });
    await registerIncome(testUserId, {
      accountId,
      amount: "999.00",
      operationDate: today,
      description: "Ingreso de este mes",
    });

    const otherPeriod = currentPeriod === "2020-01" ? "2020-02" : "2020-01";
    const dashboardOtherPeriod = await getDashboard(testUserId, otherPeriod);

    const currentMonthIncomeInOtherPeriodQuery =
      dashboardOtherPeriod.recentTransactions.find(
        (t) => t.description === "Ingreso de este mes",
      );
    // recentTransactions no filtra por periodo (son "los últimos", no "los
    // del mes"), pero el resumen sí debe ignorar movimientos fuera de rango.
    expect(dashboardOtherPeriod.summary.income).not.toBe(
      (await getDashboard(testUserId, currentPeriod)).summary.income,
    );
    expect(currentMonthIncomeInOtherPeriodQuery).toBeDefined();
  });
});

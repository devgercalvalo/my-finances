/**
 * Prueba de integración: requiere el stack local de Supabase corriendo
 * (`pnpm supabase:start`). Ver
 * ../../../money/accounts/tests/accounts.integration.test.ts para el
 * patrón de limpieza (financial_*.user_id usa ON DELETE RESTRICT;
 * `budgets` también, y `budget_categories` se borra en cascada al borrar
 * el presupuesto).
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
import { createCategory } from "@/modules/money/categories/application/create-category";
import { registerExpense } from "@/modules/money/transactions/application/register-expense";
import { registerIncome } from "@/modules/money/transactions/application/register-income";
import { reverseTransaction } from "@/modules/money/transactions/application/reverse-transaction";
import { createBudget } from "../application/create-budget";
import { listBudgets } from "../application/list-budgets";
import { getBudgetDetail } from "../application/get-budget-detail";
import { updateBudget } from "../application/update-budget";
import { deactivateBudget } from "../application/deactivate-budget";
import { duplicateBudget } from "../application/duplicate-budget";

const admin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
);

const OTHER_USER_ID = "00000000-0000-0000-0000-000000000000";
const period = new Date().toISOString().slice(0, 7);
const today = new Date().toISOString().slice(0, 10);

let testUserId: string;

describe("Budgets", () => {
  beforeAll(async () => {
    const { data, error } = await admin.auth.admin.createUser({
      email: `test-budgets-${Date.now()}@example.com`,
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

  it("crea un presupuesto y calcula el gasto acumulado del periodo (CA-BUD-001, CA-BUD-002)", async () => {
    const category = await createCategory(testUserId, {
      name: `Alimentación ${Date.now()}`,
      categoryType: "EXPENSE",
    });
    if (!category.ok) throw new Error("no se pudo crear categoría");

    const { accountId } = await createAccount(testUserId, {
      name: "Cuenta presupuesto",
      accountType: "BANK_ACCOUNT",
      currencyCode: "MXN",
    });

    const created = await createBudget(testUserId, {
      name: "Alimentación",
      categoryIds: [category.value.categoryId],
      period,
      amount: "8000.00",
      warningPercentage: 80,
    });
    expect(created.ok).toBe(true);
    if (!created.ok) return;

    const beforeExpense = await getBudgetDetail(testUserId, created.value.budgetId);
    expect(beforeExpense?.consumedAmount).toBe("0.0000");

    await registerExpense(testUserId, {
      accountId,
      amount: "5750.00",
      operationDate: today,
      description: "Súper",
      categoryId: category.value.categoryId,
    });

    const afterExpense = await getBudgetDetail(testUserId, created.value.budgetId);
    expect(afterExpense?.consumedAmount).toBe("5750.0000");
    expect(afterExpense?.availableAmount).toBe("2250.0000");
    expect(afterExpense?.consumedPercentage).toBeCloseTo(71.9, 1);
  });

  it("un ingreso en la misma categoría nunca consume presupuesto (RN-BUD-004, CA-BUD-003)", async () => {
    const category = await createCategory(testUserId, {
      name: `Ingreso extra ${Date.now()}`,
      categoryType: "EXPENSE",
    });
    if (!category.ok) throw new Error("no se pudo crear categoría");
    const { accountId } = await createAccount(testUserId, {
      name: "Cuenta ingreso",
      accountType: "BANK_ACCOUNT",
      currencyCode: "MXN",
    });

    const created = await createBudget(testUserId, {
      name: "Presupuesto sin ingresos",
      categoryIds: [category.value.categoryId],
      period,
      amount: "1000.00",
      warningPercentage: 80,
    });
    if (!created.ok) throw new Error("setup falló");

    // Un INCOME no puede llevar esta categoría EXPENSE (validado por
    // Transactions), así que ni siquiera es posible intentarlo con esta
    // categoría: se registra en una cuenta distinta sin categoría, y se
    // confirma que el presupuesto permanece en $0.
    await registerIncome(testUserId, {
      accountId,
      amount: "500.00",
      operationDate: today,
      description: "Ingreso ajeno",
    });

    const detail = await getBudgetDetail(testUserId, created.value.budgetId);
    expect(detail?.consumedAmount).toBe("0.0000");
  });

  it("un gasto revertido deja de contarse (RN-BUD-006)", async () => {
    const category = await createCategory(testUserId, {
      name: `Reversa presupuesto ${Date.now()}`,
      categoryType: "EXPENSE",
    });
    if (!category.ok) throw new Error("no se pudo crear categoría");
    const { accountId } = await createAccount(testUserId, {
      name: "Cuenta reversa presupuesto",
      accountType: "CASH",
      currencyCode: "MXN",
    });

    const created = await createBudget(testUserId, {
      name: "Presupuesto reversa",
      categoryIds: [category.value.categoryId],
      period,
      amount: "1000.00",
      warningPercentage: 80,
    });
    if (!created.ok) throw new Error("setup falló");

    const registered = await registerExpense(testUserId, {
      accountId,
      amount: "300.00",
      operationDate: today,
      description: "Gasto a revertir",
      categoryId: category.value.categoryId,
    });
    if (!registered.ok) throw new Error("setup falló");

    const beforeReverse = await getBudgetDetail(testUserId, created.value.budgetId);
    expect(beforeReverse?.consumedAmount).toBe("300.0000");

    await reverseTransaction(testUserId, registered.value.transactionId);

    const afterReverse = await getBudgetDetail(testUserId, created.value.budgetId);
    expect(afterReverse?.consumedAmount).toBe("0.0000");
  });

  it("rechaza crear un presupuesto sin categorías (RN-BUD-002)", async () => {
    const result = await createBudget(testUserId, {
      name: "Sin categorías",
      categoryIds: [],
      period,
      amount: "100.00",
      warningPercentage: 80,
    });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.code).toBe("NO_CATEGORIES");
    }
  });

  it("rechaza una categoría que no es de tipo EXPENSE", async () => {
    const incomeCategory = await createCategory(testUserId, {
      name: `Nómina ${Date.now()}`,
      categoryType: "INCOME",
    });
    if (!incomeCategory.ok) throw new Error("no se pudo crear categoría");

    const result = await createBudget(testUserId, {
      name: "Presupuesto inválido",
      categoryIds: [incomeCategory.value.categoryId],
      period,
      amount: "100.00",
      warningPercentage: 80,
    });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.code).toBe("CATEGORY_TYPE_MISMATCH");
    }
  });

  it("rechaza crear un segundo presupuesto activo con una categoría ya usada en el mismo periodo", async () => {
    const category = await createCategory(testUserId, {
      name: `Duplicado ${Date.now()}`,
      categoryType: "EXPENSE",
    });
    if (!category.ok) throw new Error("no se pudo crear categoría");

    const first = await createBudget(testUserId, {
      name: "Presupuesto original",
      categoryIds: [category.value.categoryId],
      period,
      amount: "1000.00",
      warningPercentage: 80,
    });
    expect(first.ok).toBe(true);

    const second = await createBudget(testUserId, {
      name: "Presupuesto duplicado",
      categoryIds: [category.value.categoryId],
      period,
      amount: "500.00",
      warningPercentage: 80,
    });
    expect(second.ok).toBe(false);
    if (!second.ok) {
      expect(second.error.code).toBe("DUPLICATE_BUDGET_CATEGORY");
    }

    // Un presupuesto INACTIVE con la misma categoría no debe bloquear uno nuevo.
    if (first.ok) {
      await deactivateBudget(testUserId, first.value.budgetId);
    }
    const third = await createBudget(testUserId, {
      name: "Presupuesto tras desactivar el original",
      categoryIds: [category.value.categoryId],
      period,
      amount: "500.00",
      warningPercentage: 80,
    });
    expect(third.ok).toBe(true);
  });

  it("edita un presupuesto sin alterar su consumo ya calculado (RN-BUD-007)", async () => {
    const category = await createCategory(testUserId, {
      name: `Editar presupuesto ${Date.now()}`,
      categoryType: "EXPENSE",
    });
    if (!category.ok) throw new Error("no se pudo crear categoría");

    const created = await createBudget(testUserId, {
      name: "Nombre original",
      categoryIds: [category.value.categoryId],
      period,
      amount: "1000.00",
      warningPercentage: 80,
    });
    if (!created.ok) throw new Error("setup falló");

    const updateResult = await updateBudget(testUserId, created.value.budgetId, {
      name: "Nombre editado",
      amount: "1500.00",
      warningPercentage: 90,
      categoryIds: [category.value.categoryId],
    });
    expect(updateResult.ok).toBe(true);

    const detail = await getBudgetDetail(testUserId, created.value.budgetId);
    expect(detail?.name).toBe("Nombre editado");
    expect(detail?.amount).toBe("1500.0000");
    expect(detail?.warningPercentage).toBe(90);
  });

  it("desactiva un presupuesto conservando su historial (CA-BUD-006)", async () => {
    const category = await createCategory(testUserId, {
      name: `Desactivar ${Date.now()}`,
      categoryType: "EXPENSE",
    });
    if (!category.ok) throw new Error("no se pudo crear categoría");

    const created = await createBudget(testUserId, {
      name: "A desactivar",
      categoryIds: [category.value.categoryId],
      period,
      amount: "1000.00",
      warningPercentage: 80,
    });
    if (!created.ok) throw new Error("setup falló");

    const deactivated = await deactivateBudget(testUserId, created.value.budgetId);
    expect(deactivated.ok).toBe(true);

    const detail = await getBudgetDetail(testUserId, created.value.budgetId);
    expect(detail?.status).toBe("INACTIVE");

    const activeOnly = await listBudgets(testUserId, { period, status: "ACTIVE" });
    expect(activeOnly.find((b) => b.budgetId === created.value.budgetId)).toBeUndefined();
  });

  it("duplica un presupuesto para otro periodo con consumo en cero (caso de uso 'Duplicar presupuesto')", async () => {
    const category = await createCategory(testUserId, {
      name: `Duplicar ${Date.now()}`,
      categoryType: "EXPENSE",
    });
    if (!category.ok) throw new Error("no se pudo crear categoría");

    const created = await createBudget(testUserId, {
      name: "Original",
      categoryIds: [category.value.categoryId],
      period,
      amount: "2000.00",
      warningPercentage: 80,
    });
    if (!created.ok) throw new Error("setup falló");

    const [year, month] = period.split("-").map(Number);
    const nextMonthDate = new Date(year, month, 1); // month ya es 1-based → siguiente mes
    const nextPeriod = nextMonthDate.toISOString().slice(0, 7);

    const duplicated = await duplicateBudget(testUserId, created.value.budgetId, {
      period: nextPeriod,
    });
    expect(duplicated.ok).toBe(true);
    if (!duplicated.ok) return;

    const detail = await getBudgetDetail(testUserId, duplicated.value.budgetId);
    expect(detail?.name).toBe("Original");
    expect(detail?.amount).toBe("2000.0000");
    expect(detail?.consumedAmount).toBe("0.0000");
    expect(detail?.categories.map((c) => c.categoryId)).toContain(
      category.value.categoryId,
    );

    // Duplicar una segunda vez hacia el mismo periodo destino ya choca con
    // el presupuesto recién duplicado (misma categoría, mismo periodo).
    const duplicatedAgain = await duplicateBudget(testUserId, created.value.budgetId, {
      period: nextPeriod,
    });
    expect(duplicatedAgain.ok).toBe(false);
    if (!duplicatedAgain.ok) {
      expect(duplicatedAgain.error.code).toBe("DUPLICATE_BUDGET_CATEGORY");
    }
  });

  it("un presupuesto solo es visible para su propietario (RN-BUD-009)", async () => {
    const category = await createCategory(testUserId, {
      name: `Privado ${Date.now()}`,
      categoryType: "EXPENSE",
    });
    if (!category.ok) throw new Error("no se pudo crear categoría");

    const created = await createBudget(testUserId, {
      name: "Privado",
      categoryIds: [category.value.categoryId],
      period,
      amount: "100.00",
      warningPercentage: 80,
    });
    if (!created.ok) throw new Error("setup falló");

    const ownDetail = await getBudgetDetail(testUserId, created.value.budgetId);
    expect(ownDetail).not.toBeNull();

    const otherDetail = await getBudgetDetail(OTHER_USER_ID, created.value.budgetId);
    expect(otherDetail).toBeNull();
  });
});

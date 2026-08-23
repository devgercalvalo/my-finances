/**
 * Prueba de integración: requiere el stack local de Supabase corriendo
 * (`pnpm supabase:start`). Ver
 * ../../../money/accounts/tests/accounts.integration.test.ts para el
 * patrón de limpieza (financial_*.user_id usa ON DELETE RESTRICT).
 */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createClient } from "@supabase/supabase-js";
import { and, eq, isNotNull } from "drizzle-orm";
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
import { registerTransfer } from "@/modules/money/transactions/application/register-transfer";
import { getReport } from "../application/get-report";
import { exportTransactionsCsv } from "../application/export-transactions-csv";

const admin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
);

const today = new Date().toISOString().slice(0, 10);

let testUserId: string;
let accountId: string;
let secondAccountId: string;
let alimentacionId: string;
let restaurantesId: string;
let transporteId: string;

describe("Reports", () => {
  beforeAll(async () => {
    const { data, error } = await admin.auth.admin.createUser({
      email: `test-reports-${Date.now()}@example.com`,
      password: "test-password-123",
      email_confirm: true,
    });
    if (error || !data.user) {
      throw error ?? new Error("No se pudo crear el usuario de prueba.");
    }
    testUserId = data.user.id;

    const account = await createAccount(testUserId, {
      name: "Cuenta reportes",
      accountType: "BANK_ACCOUNT",
      currencyCode: "MXN",
    });
    accountId = account.accountId;

    const secondAccount = await createAccount(testUserId, {
      name: "Cuenta reportes 2",
      accountType: "BANK_ACCOUNT",
      currencyCode: "MXN",
    });
    secondAccountId = secondAccount.accountId;

    const alimentacion = await createCategory(testUserId, {
      name: `Alimentación ${Date.now()}`,
      categoryType: "EXPENSE",
    });
    if (!alimentacion.ok) throw new Error("no se pudo crear categoría raíz");
    alimentacionId = alimentacion.value.categoryId;

    const restaurantes = await createCategory(testUserId, {
      name: "Restaurantes",
      categoryType: "EXPENSE",
      parentCategoryId: alimentacionId,
    });
    if (!restaurantes.ok) throw new Error("no se pudo crear subcategoría");
    restaurantesId = restaurantes.value.categoryId;

    const transporte = await createCategory(testUserId, {
      name: `Transporte ${Date.now()}`,
      categoryType: "EXPENSE",
    });
    if (!transporte.ok) throw new Error("no se pudo crear categoría raíz");
    transporteId = transporte.value.categoryId;

    // Ingreso: $20,000.
    await registerIncome(testUserId, {
      accountId,
      amount: "20000.00",
      operationDate: today,
      description: "Salario",
    });
    // Gasto directo en la raíz Alimentación (sin subcategoría): $3,000.
    await registerExpense(testUserId, {
      accountId,
      amount: "3000.00",
      operationDate: today,
      description: "Súper",
      categoryId: alimentacionId,
    });
    // Gasto en la subcategoría Restaurantes: $1,500.
    await registerExpense(testUserId, {
      accountId,
      amount: "1500.00",
      operationDate: today,
      description: "Cena",
      categoryId: restaurantesId,
    });
    // Gasto en Transporte: $2,000.
    await registerExpense(testUserId, {
      accountId,
      amount: "2000.00",
      operationDate: today,
      description: "Gasolina",
      categoryId: transporteId,
    });
    // Transferencia: nunca cuenta como ingreso ni gasto (RN-REP-002).
    await registerTransfer(testUserId, {
      sourceAccountId: accountId,
      destinationAccountId: secondAccountId,
      amount: "500.00",
      operationDate: today,
      description: "Ahorro",
    });
  });

  afterAll(async () => {
    if (testUserId) {
      await db
        .delete(financialTransactions)
        .where(
          and(
            eq(financialTransactions.userId, testUserId),
            isNotNull(financialTransactions.reversedTransactionId),
          ),
        );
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

  it("calcula los totales del rango excluyendo transferencias (CA-REP-001, CA-REP-002)", async () => {
    const result = await getReport(testUserId, { from: today, to: today });
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.value.summary.income).toBe("20000.0000");
    expect(result.value.summary.expense).toBe("6500.0000");
    expect(result.value.summary.savings).toBe("13500.0000");
  });

  it("agrupa las subcategorías bajo su categoría raíz (RN-REP-003)", async () => {
    const result = await getReport(testUserId, { from: today, to: today });
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    const alimentacion = result.value.categoryBreakdown.find(
      (category) => category.categoryId === alimentacionId,
    );
    expect(alimentacion?.amount).toBe("4500.0000");
    expect(alimentacion?.subcategories).toHaveLength(1);
    expect(alimentacion?.subcategories[0]?.categoryId).toBe(restaurantesId);
    expect(alimentacion?.subcategories[0]?.amount).toBe("1500.0000");

    const transporte = result.value.categoryBreakdown.find(
      (category) => category.categoryId === transporteId,
    );
    expect(transporte?.amount).toBe("2000.0000");
    expect(transporte?.subcategories).toHaveLength(0);
  });

  it("filtra por cuenta y por categoría (docs/04-api/reports.md, sección 3)", async () => {
    const byAccount = await getReport(testUserId, {
      from: today,
      to: today,
      accountId: secondAccountId,
    });
    expect(byAccount.ok).toBe(true);
    if (byAccount.ok) {
      // La segunda cuenta solo recibió el lado destino de la transferencia,
      // que nunca cuenta como ingreso/gasto.
      expect(byAccount.value.summary.income).toBe("0.0000");
      expect(byAccount.value.summary.expense).toBe("0.0000");
    }

    const byCategory = await getReport(testUserId, {
      from: today,
      to: today,
      categoryId: alimentacionId,
    });
    expect(byCategory.ok).toBe(true);
    if (byCategory.ok) {
      expect(byCategory.value.summary.expense).toBe("4500.0000");
      expect(byCategory.value.categoryBreakdown).toHaveLength(1);
    }
  });

  it("rechaza un rango invertido (INVALID_RANGE)", async () => {
    const result = await getReport(testUserId, { from: today, to: "2000-01-01" });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.code).toBe("INVALID_RANGE");
    }
  });

  it("rechaza un rango mayor a 24 meses (RANGE_TOO_LARGE)", async () => {
    const result = await getReport(testUserId, { from: "2020-01-01", to: "2023-06-01" });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.code).toBe("RANGE_TOO_LARGE");
    }
  });

  it("exporta el historial filtrado a CSV (CA-REP-003)", async () => {
    const result = await exportTransactionsCsv(testUserId, { from: today, to: today });
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    const lines = result.value.split("\n");
    expect(lines[0]).toBe(
      "operation_date,description,category,account,type,amount,currency",
    );
    // 1 ingreso + 3 gastos + 1 transferencia = 5 filas de datos.
    expect(lines).toHaveLength(6);
    expect(result.value).toContain("Salario");
    expect(result.value).toContain("Ahorro");
  });

  it("la exportación respeta los mismos filtros que la pantalla (RN-REP-004)", async () => {
    const result = await exportTransactionsCsv(testUserId, {
      from: today,
      to: today,
      categoryId: transporteId,
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    const lines = result.value.split("\n");
    expect(lines).toHaveLength(2);
    expect(result.value).toContain("Gasolina");
  });
});

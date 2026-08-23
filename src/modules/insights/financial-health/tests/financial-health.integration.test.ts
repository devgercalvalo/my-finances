/**
 * Prueba de integración: requiere el stack local de Supabase corriendo
 * (`pnpm supabase:start`). Ver
 * ../../../money/accounts/tests/accounts.integration.test.ts para el
 * patrón de limpieza (financial_*.user_id usa ON DELETE RESTRICT).
 *
 * Cada `it()` crea y limpia su propio usuario en `afterEach` (no un
 * único usuario compartido en `beforeAll`/`afterAll`) porque Salud
 * financiera calcula siempre sobre *todos* los movimientos de los
 * últimos 3 meses del usuario — reutilizar un usuario entre escenarios
 * distintos (sin deuda / con gasto / etc.) los contaminaría entre sí.
 */
import { afterEach, describe, expect, it } from "vitest";
import { createClient } from "@supabase/supabase-js";
import { eq } from "drizzle-orm";
import { db } from "@/infrastructure/database/client";
import {
  financialAccounts,
  financialMovements,
  financialTransactions,
} from "@/infrastructure/database/schema";
import { createAccount } from "@/modules/money/accounts/application/create-account";
import { registerExpense } from "@/modules/money/transactions/application/register-expense";
import { registerIncome } from "@/modules/money/transactions/application/register-income";
import { getFinancialHealth } from "../application/get-financial-health";

const admin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
);

const today = new Date().toISOString().slice(0, 10);

let currentTestUserId: string | undefined;

afterEach(async () => {
  if (currentTestUserId) {
    await db
      .delete(financialMovements)
      .where(eq(financialMovements.userId, currentTestUserId));
    await db
      .delete(financialTransactions)
      .where(eq(financialTransactions.userId, currentTestUserId));
    await db
      .delete(financialAccounts)
      .where(eq(financialAccounts.userId, currentTestUserId));
    const { error } = await admin.auth.admin.deleteUser(currentTestUserId);
    if (error) {
      throw error;
    }
    currentTestUserId = undefined;
  }
});

async function createTestUser(label: string): Promise<string> {
  const { data, error } = await admin.auth.admin.createUser({
    email: `test-financial-health-${label}-${Date.now()}@example.com`,
    password: "test-password-123",
    email_confirm: true,
  });
  if (error || !data.user) {
    throw error ?? new Error("No se pudo crear el usuario de prueba.");
  }
  currentTestUserId = data.user.id;
  return data.user.id;
}

describe("Financial health", () => {
  it("sin ningún movimiento, el fondo de emergencia se reporta como 'sin datos' y la deuda como 'Sin deuda' (CA-HEALTH-003)", async () => {
    const userId = await createTestUser("empty");

    const result = await getFinancialHealth(userId);
    expect(result.emergencyFund.monthsCovered).toBeNull();
    expect(result.emergencyFund.level).toBeNull();
    expect(result.debt.monthsToPayOff).toBe(0);
    expect(result.debt.level).toBe("NONE");
  });

  it("calcula el fondo de emergencia a partir del saldo líquido y el gasto promedio (RN-HEALTH-001, CA-HEALTH-001)", async () => {
    const userId = await createTestUser("emergency-fund");

    const account = await createAccount(userId, {
      name: "Cuenta salud",
      accountType: "BANK_ACCOUNT",
      currencyCode: "MXN",
    });

    // Ingreso $12,000, gasto $9,000 en el mes actual (único mes con
    // movimientos de los 3 del promedio) → saldo líquido $3,000, gasto
    // promedio $9,000/3 = $3,000/mes → 1 mes cubierto (RN-HEALTH-003: LOW).
    await registerIncome(userId, {
      accountId: account.accountId,
      amount: "12000.00",
      operationDate: today,
      description: "Salario",
    });
    await registerExpense(userId, {
      accountId: account.accountId,
      amount: "9000.00",
      operationDate: today,
      description: "Gastos del mes",
    });

    const result = await getFinancialHealth(userId);
    expect(result.emergencyFund.monthsCovered).toBe(1);
    expect(result.emergencyFund.level).toBe("LOW");
  });

  it("sin deuda, el endeudamiento siempre es 'Sin deuda' aunque no haya ingresos (RN-HEALTH-002)", async () => {
    const userId = await createTestUser("no-debt");

    const result = await getFinancialHealth(userId);
    expect(result.debt.monthsToPayOff).toBe(0);
    expect(result.debt.level).toBe("NONE");
  });
});

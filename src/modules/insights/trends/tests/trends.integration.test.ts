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
  financialMovements,
  financialTransactions,
} from "@/infrastructure/database/schema";
import { createAccount } from "@/modules/money/accounts/application/create-account";
import { registerExpense } from "@/modules/money/transactions/application/register-expense";
import { registerIncome } from "@/modules/money/transactions/application/register-income";
import { registerTransfer } from "@/modules/money/transactions/application/register-transfer";
import { currentPeriod, previousPeriod, shiftPeriod } from "@/shared/dates/month-period";
import { getMonthlyTrend } from "../application/get-monthly-trend";

const admin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
);

const period = currentPeriod();
const previous = previousPeriod(period);
const twoMonthsAgo = shiftPeriod(period, -2);
const today = `${period}-10`;
const previousDay = `${previous}-10`;

let testUserId: string;
let accountId: string;
let secondAccountId: string;

describe("Monthly trend", () => {
  beforeAll(async () => {
    const { data, error } = await admin.auth.admin.createUser({
      email: `test-trends-${Date.now()}@example.com`,
      password: "test-password-123",
      email_confirm: true,
    });
    if (error || !data.user) {
      throw error ?? new Error("No se pudo crear el usuario de prueba.");
    }
    testUserId = data.user.id;

    const account = await createAccount(testUserId, {
      name: "Cuenta tendencias",
      accountType: "BANK_ACCOUNT",
      currencyCode: "MXN",
    });
    accountId = account.accountId;

    const secondAccount = await createAccount(testUserId, {
      name: "Cuenta tendencias 2",
      accountType: "BANK_ACCOUNT",
      currencyCode: "MXN",
    });
    secondAccountId = secondAccount.accountId;

    // Mes actual: ingreso $10,000, gasto $4,000.
    await registerIncome(testUserId, {
      accountId,
      amount: "10000.00",
      operationDate: today,
      description: "Salario",
    });
    await registerExpense(testUserId, {
      accountId,
      amount: "4000.00",
      operationDate: today,
      description: "Gastos varios",
    });
    // Mes anterior: ingreso $8,000, sin gastos.
    await registerIncome(testUserId, {
      accountId,
      amount: "8000.00",
      operationDate: previousDay,
      description: "Salario",
    });
    // Transferencia en el mes actual: nunca cuenta como ingreso/gasto (RN-TRD-002).
    await registerTransfer(testUserId, {
      sourceAccountId: accountId,
      destinationAccountId: secondAccountId,
      amount: "1000.00",
      operationDate: today,
      description: "Ahorro",
    });
    // "Dos meses atrás" queda intencionalmente sin ningún movimiento.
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
      const { error } = await admin.auth.admin.deleteUser(testUserId);
      if (error) {
        throw error;
      }
    }
  });

  it("calcula ingresos/gastos por mes, incluyendo meses sin movimientos (CA-TRD-001)", async () => {
    const result = await getMonthlyTrend(testUserId, period, 6);

    expect(result.monthsCount).toBe(6);
    expect(result.months).toHaveLength(6);
    expect(result.months[result.months.length - 1]?.period).toBe(period);
    expect(result.months[result.months.length - 2]?.period).toBe(previous);

    const currentMonth = result.months.find((month) => month.period === period);
    expect(currentMonth?.income).toBe("10000.0000");
    expect(currentMonth?.expense).toBe("4000.0000");
    expect(currentMonth?.savings).toBe("6000.0000");

    const previousMonth = result.months.find((month) => month.period === previous);
    expect(previousMonth?.income).toBe("8000.0000");
    expect(previousMonth?.expense).toBe("0.0000");

    const emptyMonth = result.months.find((month) => month.period === twoMonthsAgo);
    expect(emptyMonth?.income).toBe("0.0000");
    expect(emptyMonth?.expense).toBe("0.0000");
  });

  it("excluye transferencias del total de ingresos/gastos (RN-TRD-002, CA-TRD-002)", async () => {
    const result = await getMonthlyTrend(testUserId, period, 6);
    const currentMonth = result.months.find((month) => month.period === period);
    // $10,000 de ingreso, $4,000 de gasto; la transferencia de $1,000 no
    // debe alterar ninguna de las dos cifras.
    expect(currentMonth?.income).toBe("10000.0000");
    expect(currentMonth?.expense).toBe("4000.0000");
  });

  it("normaliza una cantidad de meses inválida al valor por defecto (RN-TRD-003)", async () => {
    const result = await getMonthlyTrend(testUserId, period, 999);
    expect(result.monthsCount).toBe(6);
    expect(result.months).toHaveLength(6);
  });
});

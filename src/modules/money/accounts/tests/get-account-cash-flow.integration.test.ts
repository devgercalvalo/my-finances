/**
 * Prueba de integración: requiere el stack local de Supabase corriendo
 * (`pnpm supabase:start`). Ver
 * ./accounts.integration.test.ts para el patrón de limpieza
 * (financial_*.user_id usa ON DELETE RESTRICT).
 */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createClient } from "@supabase/supabase-js";
import { and, eq, isNotNull } from "drizzle-orm";
import { db } from "@/infrastructure/database/client";
import {
  financialAccounts,
  financialMovements,
  financialTransactions,
} from "@/infrastructure/database/schema";
import { createAccount } from "../application/create-account";
import { registerIncome } from "@/modules/money/transactions/application/register-income";
import { registerExpense } from "@/modules/money/transactions/application/register-expense";
import { getAccountCashFlow } from "../application/get-account-cash-flow";

const admin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
);

const today = new Date().toISOString().slice(0, 10);
const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
const twoDaysAgo = new Date(Date.now() - 2 * 86400000).toISOString().slice(0, 10);

let testUserId: string;
let accountId: string;

describe("Account cash flow", () => {
  beforeAll(async () => {
    const { data, error } = await admin.auth.admin.createUser({
      email: `test-cash-flow-${Date.now()}@example.com`,
      password: "test-password-123",
      email_confirm: true,
    });
    if (error || !data.user) {
      throw error ?? new Error("No se pudo crear el usuario de prueba.");
    }
    testUserId = data.user.id;

    const account = await createAccount(testUserId, {
      name: "Cuenta flujo",
      accountType: "BANK_ACCOUNT",
      currencyCode: "MXN",
    });
    accountId = account.accountId;

    // Dos días atrás: +1000 (fuera del rango que se consultará).
    await registerIncome(testUserId, {
      accountId,
      amount: "1000.00",
      operationDate: twoDaysAgo,
      description: "Depósito inicial",
    });
    // Ayer: -200 (dentro del rango).
    await registerExpense(testUserId, {
      accountId,
      amount: "200.00",
      operationDate: yesterday,
      description: "Café",
    });
    // Hoy: +500 (dentro del rango).
    await registerIncome(testUserId, {
      accountId,
      amount: "500.00",
      operationDate: today,
      description: "Reembolso",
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
      const { error } = await admin.auth.admin.deleteUser(testUserId);
      if (error) {
        throw error;
      }
    }
  });

  it("calcula el saldo corriente incluyendo movimientos anteriores al rango filtrado (RN-CASHFLOW-002, CA-CASHFLOW-002)", async () => {
    const result = await getAccountCashFlow(testUserId, accountId, yesterday, today);
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.value.entries).toHaveLength(2);

    // El saldo corriente del primer movimiento visible (ayer, -200) debe
    // partir de 1000 (el depósito de hace dos días, fuera del rango).
    expect(result.value.entries[0]?.amount).toBe("-200.0000");
    expect(result.value.entries[0]?.runningBalance).toBe("800.0000");

    expect(result.value.entries[1]?.amount).toBe("500.0000");
    expect(result.value.entries[1]?.runningBalance).toBe("1300.0000");
  });

  it("con el rango completo, el último saldo corriente coincide con el saldo derivado de la cuenta (CA-CASHFLOW-001)", async () => {
    const result = await getAccountCashFlow(testUserId, accountId, twoDaysAgo, today);
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.value.entries).toHaveLength(3);
    expect(result.value.entries[2]?.runningBalance).toBe("1300.0000");
  });

  it("rechaza una cuenta ajena o inexistente (RN-CASHFLOW-003, CA-CASHFLOW-003)", async () => {
    const result = await getAccountCashFlow(
      testUserId,
      "00000000-0000-0000-0000-000000000000",
      today,
      today,
    );
    expect(result.ok).toBe(false);
  });
});

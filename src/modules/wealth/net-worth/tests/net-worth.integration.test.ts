/**
 * Prueba de integración: requiere el stack local de Supabase corriendo
 * (`pnpm supabase:start`).
 */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createClient } from "@supabase/supabase-js";
import { and, eq, isNotNull } from "drizzle-orm";
import { db } from "@/infrastructure/database/client";
import {
  assetValuations,
  assets,
  financialAccounts,
  financialMovements,
  financialTransactions,
  liabilities,
  liabilityBalanceHistory,
} from "@/infrastructure/database/schema";
import { createAccount } from "@/modules/money/accounts/application/create-account";
import { registerIncome } from "@/modules/money/transactions/application/register-income";
import { registerExpense } from "@/modules/money/transactions/application/register-expense";
import { createAsset } from "@/modules/wealth/assets/application/create-asset";
import { createLiability } from "@/modules/wealth/liabilities/application/create-liability";
import { getNetWorth } from "../application/get-net-worth";

const admin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
);

const today = new Date().toISOString().slice(0, 10);

let testUserId: string;

describe("Net worth", () => {
  beforeAll(async () => {
    const { data, error } = await admin.auth.admin.createUser({
      email: `test-networth-${Date.now()}@example.com`,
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
      await db
        .delete(liabilityBalanceHistory)
        .where(eq(liabilityBalanceHistory.userId, testUserId));
      await db.delete(liabilities).where(eq(liabilities.userId, testUserId));
      await db.delete(assetValuations).where(eq(assetValuations.userId, testUserId));
      await db.delete(assets).where(eq(assets.userId, testUserId));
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
      const { error } = await admin.auth.admin.deleteUser(testUserId);
      if (error) {
        throw error;
      }
    }
  });

  it("combina saldos líquidos, deuda de tarjeta, activos y pasivos sin duplicar (CA-LIA-007)", async () => {
    const { accountId: bank } = await createAccount(testUserId, {
      name: "BBVA Net Worth",
      accountType: "BANK_ACCOUNT",
      currencyCode: "MXN",
    });
    const { accountId: creditCard } = await createAccount(testUserId, {
      name: "HSBC Net Worth",
      accountType: "CREDIT_CARD",
      currencyCode: "MXN",
    });

    await registerIncome(testUserId, {
      accountId: bank,
      amount: "100000.00",
      operationDate: today,
      description: "Depósito neto",
    });
    // Deuda de tarjeta de $6,200.
    await registerExpense(testUserId, {
      accountId: creditCard,
      amount: "6200.00",
      operationDate: today,
      description: "Compra tarjeta neto",
    });

    await createAsset(testUserId, {
      name: "Casa Net Worth",
      assetType: "REAL_ESTATE",
      currencyCode: "MXN",
      initialValue: "3250000.00",
      initialValuationDate: today,
    });

    await createLiability(testUserId, {
      name: "Hipoteca Net Worth",
      liabilityType: "MORTGAGE",
      currencyCode: "MXN",
      initialBalance: "1850000.00",
      initialBalanceDate: today,
    });

    const netWorth = await getNetWorth(testUserId);

    expect(netWorth.liquidAccountBalances).toBe("100000.0000");
    expect(netWorth.creditCardDebt).toBe("6200.0000");
    expect(netWorth.assetsValue).toBe("3250000.0000");
    expect(netWorth.liabilitiesBalance).toBe("1850000.0000");
    // 100000 + 3250000 - 6200 - 1850000 = 1493800
    expect(netWorth.netWorth).toBe("1493800.0000");
  });
});

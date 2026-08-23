/**
 * Prueba de integración: requiere el stack local de Supabase corriendo
 * (`pnpm supabase:start`), igual que
 * ../../accounts/tests/accounts.integration.test.ts.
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
import { createAccount } from "@/modules/money/accounts/application/create-account";
import { listAccounts } from "@/modules/money/accounts/application/list-accounts";
import { archiveAccount } from "@/modules/money/accounts/application/archive-account";
import { registerIncome } from "../application/register-income";
import { registerExpense } from "../application/register-expense";
import { registerTransfer } from "../application/register-transfer";
import { registerCreditCardPayment } from "../application/register-credit-card-payment";
import { registerAdjustment } from "../application/register-adjustment";
import { reverseTransaction } from "../application/reverse-transaction";
import { listTransactions } from "../application/list-transactions";
import { getTransactionDetail } from "../application/get-transaction-detail";

const admin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
);

const OTHER_USER_ID = "00000000-0000-0000-0000-000000000000";

let testUserId: string;

async function balanceOf(accountId: string): Promise<string> {
  const accounts = await listAccounts(testUserId);
  return accounts.find((account) => account.accountId === accountId)?.balance ?? "0";
}

describe("Transactions + Movements", () => {
  beforeAll(async () => {
    const { data, error } = await admin.auth.admin.createUser({
      email: `test-transactions-${Date.now()}@example.com`,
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
      // Igual que en accounts.integration.test.ts: financial_accounts.user_id
      // (y el resto de tablas financieras) usa ON DELETE RESTRICT hacia
      // auth.users a propósito (docs/02-architecture/database.md, sección
      // 40). Además, financial_transactions se autorreferencia mediante
      // reversed_transaction_id (RESTRICT): no se puede borrar una
      // transacción original mientras su reversa todavía la referencie, así
      // que las reversas (hijas) se borran primero.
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

  it("registra un ingreso y refleja el nuevo saldo (CA-TXN-001)", async () => {
    const { accountId } = await createAccount(testUserId, {
      name: "BBVA Nómina",
      accountType: "BANK_ACCOUNT",
      currencyCode: "MXN",
    });

    const result = await registerIncome(testUserId, {
      accountId,
      amount: "25000.00",
      operationDate: "2026-08-15",
      description: "Nómina",
    });

    expect(result.ok).toBe(true);
    expect(await balanceOf(accountId)).toBe("25000.0000");
  });

  it("registra un gasto y refleja el nuevo saldo (CA-TXN-002)", async () => {
    const { accountId } = await createAccount(testUserId, {
      name: "BBVA Gastos",
      accountType: "BANK_ACCOUNT",
      currencyCode: "MXN",
    });
    await registerIncome(testUserId, {
      accountId,
      amount: "1000.00",
      operationDate: "2026-08-15",
      description: "Depósito inicial",
    });

    const result = await registerExpense(testUserId, {
      accountId,
      amount: "150.00",
      operationDate: "2026-08-18",
      description: "Supermercado",
    });

    expect(result.ok).toBe(true);
    expect(await balanceOf(accountId)).toBe("850.0000");
  });

  it("registra una transferencia; la suma de sus movimientos es cero (CA-TXN-003)", async () => {
    const { accountId: source } = await createAccount(testUserId, {
      name: "BBVA",
      accountType: "BANK_ACCOUNT",
      currencyCode: "MXN",
    });
    const { accountId: destination } = await createAccount(testUserId, {
      name: "Nu",
      accountType: "DIGITAL_WALLET",
      currencyCode: "MXN",
    });
    await registerIncome(testUserId, {
      accountId: source,
      amount: "10000.00",
      operationDate: "2026-08-01",
      description: "Depósito inicial",
    });

    const result = await registerTransfer(testUserId, {
      sourceAccountId: source,
      destinationAccountId: destination,
      amount: "5000.00",
      operationDate: "2026-08-14",
      description: "Transferencia BBVA a Nu",
    });

    expect(result.ok).toBe(true);
    expect(await balanceOf(source)).toBe("5000.0000");
    expect(await balanceOf(destination)).toBe("5000.0000");
  });

  it("rechaza una transferencia con la misma cuenta origen y destino (RN-TXN-009)", async () => {
    const { accountId } = await createAccount(testUserId, {
      name: "Cuenta única",
      accountType: "CASH",
      currencyCode: "MXN",
    });

    const result = await registerTransfer(testUserId, {
      sourceAccountId: accountId,
      destinationAccountId: accountId,
      amount: "100.00",
      operationDate: "2026-08-14",
      description: "Autotransferencia",
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.code).toBe("SAME_ACCOUNT");
    }
  });

  it("registra el pago de una tarjeta: la deuda disminuye (CA-TXN-004)", async () => {
    const { accountId: bank } = await createAccount(testUserId, {
      name: "BBVA Pagos",
      accountType: "BANK_ACCOUNT",
      currencyCode: "MXN",
    });
    const { accountId: creditCard } = await createAccount(testUserId, {
      name: "HSBC Crédito",
      accountType: "CREDIT_CARD",
      currencyCode: "MXN",
    });
    await registerIncome(testUserId, {
      accountId: bank,
      amount: "10000.00",
      operationDate: "2026-08-01",
      description: "Depósito inicial",
    });
    // Compra con tarjeta: EXPENSE sobre una cuenta CREDIT_CARD (ADR-002, sección 10).
    await registerExpense(testUserId, {
      accountId: creditCard,
      amount: "3500.00",
      operationDate: "2026-08-10",
      description: "Amazon",
    });
    expect(await balanceOf(creditCard)).toBe("-3500.0000");

    const result = await registerCreditCardPayment(testUserId, {
      sourceAccountId: bank,
      creditCardAccountId: creditCard,
      amount: "3500.00",
      operationDate: "2026-08-18",
      description: "Pago HSBC",
    });

    expect(result.ok).toBe(true);
    expect(await balanceOf(creditCard)).toBe("0.0000");
    expect(await balanceOf(bank)).toBe("6500.0000");
  });

  it("rechaza pagar una tarjeta que no es de tipo CREDIT_CARD (ADR-001)", async () => {
    const { accountId: bank } = await createAccount(testUserId, {
      name: "BBVA",
      accountType: "BANK_ACCOUNT",
      currencyCode: "MXN",
    });
    const { accountId: notACard } = await createAccount(testUserId, {
      name: "Efectivo",
      accountType: "CASH",
      currencyCode: "MXN",
    });

    const result = await registerCreditCardPayment(testUserId, {
      sourceAccountId: bank,
      creditCardAccountId: notACard,
      amount: "100.00",
      operationDate: "2026-08-18",
      description: "Pago inválido",
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.code).toBe("NOT_A_CREDIT_CARD");
    }
  });

  it("registra un ajuste con monto firmado (saldo inicial)", async () => {
    const { accountId } = await createAccount(testUserId, {
      name: "Cuenta con saldo inicial",
      accountType: "BANK_ACCOUNT",
      currencyCode: "MXN",
    });

    const result = await registerAdjustment(testUserId, {
      accountId,
      amount: "15000.00",
      operationDate: "2026-01-01",
      description: "Saldo inicial",
    });

    expect(result.ok).toBe(true);
    expect(await balanceOf(accountId)).toBe("15000.0000");
  });

  it("rechaza usar una cuenta archivada (RN-TXN-006, CA-TXN-010)", async () => {
    const { accountId } = await createAccount(testUserId, {
      name: "Cuenta a archivar",
      accountType: "CASH",
      currencyCode: "MXN",
    });
    await archiveAccount(testUserId, accountId);

    const result = await registerIncome(testUserId, {
      accountId,
      amount: "100.00",
      operationDate: "2026-08-18",
      description: "Ingreso inválido",
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.code).toBe("ACCOUNT_NOT_ACTIVE");
    }
  });

  it("revierte una transacción confirmada: movimientos opuestos y ambas visibles (CA-TXN-006)", async () => {
    const { accountId } = await createAccount(testUserId, {
      name: "Cuenta a revertir",
      accountType: "BANK_ACCOUNT",
      currencyCode: "MXN",
    });
    const registered = await registerIncome(testUserId, {
      accountId,
      amount: "500.00",
      operationDate: "2026-08-18",
      description: "Ingreso a revertir",
    });
    expect(registered.ok).toBe(true);
    if (!registered.ok) return;

    expect(await balanceOf(accountId)).toBe("500.0000");

    const reversal = await reverseTransaction(
      testUserId,
      registered.value.transactionId,
      "Registrado por error",
    );

    expect(reversal.ok).toBe(true);
    expect(await balanceOf(accountId)).toBe("0.0000");

    if (!reversal.ok) return;

    const original = await getTransactionDetail(
      testUserId,
      registered.value.transactionId,
    );
    expect(original?.status).toBe("REVERSED");
    expect(original?.reversalTransactionId).toBe(reversal.value.reversalTransactionId);

    const reversalDetail = await getTransactionDetail(
      testUserId,
      reversal.value.reversalTransactionId,
    );
    expect(reversalDetail?.transactionType).toBe("REVERSAL");
    expect(reversalDetail?.reversedTransactionId).toBe(registered.value.transactionId);
    // El original fue un INCOME de +500: la reversa debe cancelarlo con -500
    // (RN-TXN-012: mismo monto absoluto, signo invertido).
    expect(reversalDetail?.movements[0]?.amount).toBe("-500.0000");
  });

  it("rechaza revertir una transacción ya revertida (RN-TXN-011)", async () => {
    const { accountId } = await createAccount(testUserId, {
      name: "Cuenta doble reversa",
      accountType: "CASH",
      currencyCode: "MXN",
    });
    const registered = await registerIncome(testUserId, {
      accountId,
      amount: "200.00",
      operationDate: "2026-08-18",
      description: "Ingreso",
    });
    if (!registered.ok) throw new Error("setup falló");

    await reverseTransaction(testUserId, registered.value.transactionId);
    const second = await reverseTransaction(testUserId, registered.value.transactionId);

    expect(second.ok).toBe(false);
    if (!second.ok) {
      expect(second.error.code).toBe("ALREADY_REVERSED");
    }
  });

  it("el detalle de una transacción solo es visible para su propietario (RN-TXN-014)", async () => {
    const { accountId } = await createAccount(testUserId, {
      name: "Cuenta privada",
      accountType: "CASH",
      currencyCode: "MXN",
    });
    const registered = await registerIncome(testUserId, {
      accountId,
      amount: "50.00",
      operationDate: "2026-08-18",
      description: "Privado",
    });
    if (!registered.ok) throw new Error("setup falló");

    const ownDetail = await getTransactionDetail(
      testUserId,
      registered.value.transactionId,
    );
    expect(ownDetail).not.toBeNull();

    const otherDetail = await getTransactionDetail(
      OTHER_USER_ID,
      registered.value.transactionId,
    );
    expect(otherDetail).toBeNull();
  });

  it("lista y filtra el historial por cuenta y tipo (CA-TXN-008)", async () => {
    const { accountId } = await createAccount(testUserId, {
      name: "Cuenta para filtros",
      accountType: "BANK_ACCOUNT",
      currencyCode: "MXN",
    });
    await registerIncome(testUserId, {
      accountId,
      amount: "300.00",
      operationDate: "2026-08-01",
      description: "Ingreso filtrable",
    });
    await registerExpense(testUserId, {
      accountId,
      amount: "50.00",
      operationDate: "2026-08-02",
      description: "Gasto filtrable",
    });

    const onlyIncome = await listTransactions(testUserId, {
      accountId,
      transactionType: "INCOME",
    });

    expect(onlyIncome.data.length).toBeGreaterThanOrEqual(1);
    expect(onlyIncome.data.every((item) => item.transactionType === "INCOME")).toBe(true);
    expect(
      onlyIncome.data.every((item) =>
        item.movements.some((movement) => movement.accountId === accountId),
      ),
    ).toBe(true);
  });
});

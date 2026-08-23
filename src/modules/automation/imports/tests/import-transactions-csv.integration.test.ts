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
import { getTransactionDetail } from "@/modules/money/transactions/application/get-transaction-detail";
import { listTransactions } from "@/modules/money/transactions/application/list-transactions";
import { importTransactionsCsv } from "../application/import-transactions-csv";

const admin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
);

const today = new Date().toISOString().slice(0, 10);

let testUserId: string;
let alimentacionName: string;

describe("Import transactions CSV", () => {
  beforeAll(async () => {
    const { data, error } = await admin.auth.admin.createUser({
      email: `test-csv-import-${Date.now()}@example.com`,
      password: "test-password-123",
      email_confirm: true,
    });
    if (error || !data.user) {
      throw error ?? new Error("No se pudo crear el usuario de prueba.");
    }
    testUserId = data.user.id;

    await createAccount(testUserId, {
      name: "Cuenta CSV",
      accountType: "BANK_ACCOUNT",
      currencyCode: "MXN",
    });

    alimentacionName = `Alimentación ${Date.now()}`;
    const alimentacion = await createCategory(testUserId, {
      name: alimentacionName,
      categoryType: "EXPENSE",
    });
    if (!alimentacion.ok) throw new Error("no se pudo crear categoría");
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

  it("rechaza un archivo con encabezado inválido (RN-IMP-001, CA-IMP-003)", async () => {
    const result = await importTransactionsCsv(testUserId, "a,b,c\n1,2,3");
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toBe("INVALID_HEADER");
    }
  });

  it("importa filas válidas y omite las inválidas sin interrumpir la importación (CA-IMP-001, CA-IMP-002)", async () => {
    const header = "operation_date,description,category,account,type,amount,currency";
    const rows = [
      header,
      // Válida: ingreso sin categoría.
      `${today},Salario,,Cuenta CSV,INCOME,20000.00,MXN`,
      // Válida: gasto con categoría.
      `${today},Súper,${alimentacionName},Cuenta CSV,EXPENSE,850.00,MXN`,
      // Inválida: cuenta inexistente.
      `${today},Gasto raro,,Cuenta Fantasma,EXPENSE,100.00,MXN`,
      // Inválida: tipo no soportado.
      `${today},Transferencia,,Cuenta CSV,TRANSFER,500.00,MXN`,
      // Inválida: monto no numérico.
      `${today},Gasto malo,,Cuenta CSV,EXPENSE,abc,MXN`,
    ].join("\n");

    const result = await importTransactionsCsv(testUserId, rows);
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.importedCount).toBe(2);
    expect(result.skipped).toHaveLength(3);
    expect(result.skipped.map((row) => row.rowNumber)).toEqual([4, 5, 6]);

    const list = await listTransactions(testUserId, { status: "CONFIRMED" });
    expect(list.data).toHaveLength(2);

    const imported = list.data.find((transaction) => transaction.description === "Súper");
    expect(imported).toBeTruthy();
    expect(imported?.categoryName).toBe(alimentacionName);

    const detail = await getTransactionDetail(testUserId, imported!.transactionId);
    expect(detail?.notes).toContain("Importado desde CSV");
  });

  it("hace match de categoría insensible a mayúsculas/minúsculas", async () => {
    const header = "operation_date,description,category,account,type,amount,currency";
    const rows = [
      header,
      `${today},Cena,${alimentacionName.toUpperCase()},Cuenta CSV,EXPENSE,300.00,MXN`,
    ].join("\n");

    const result = await importTransactionsCsv(testUserId, rows);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.importedCount).toBe(1);
    expect(result.skipped).toHaveLength(0);
  });
});

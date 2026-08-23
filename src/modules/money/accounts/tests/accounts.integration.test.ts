/**
 * Prueba de integración: requiere el stack local de Supabase corriendo
 * (`pnpm supabase:start`), igual que
 * ../../identity/authentication/tests/initialize-financial-profile.test.ts.
 */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createClient } from "@supabase/supabase-js";
import { eq } from "drizzle-orm";
import { db } from "@/infrastructure/database/client";
import { financialAccounts } from "@/infrastructure/database/schema";
import { createAccount } from "../application/create-account";
import { listAccounts } from "../application/list-accounts";
import { getAccountDetail } from "../application/get-account-detail";
import { archiveAccount } from "../application/archive-account";

const admin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
);

let testUserId: string;

describe("Accounts", () => {
  beforeAll(async () => {
    const { data, error } = await admin.auth.admin.createUser({
      email: `test-accounts-${Date.now()}@example.com`,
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
      // financial_accounts.user_id → auth.users usa ON DELETE RESTRICT
      // deliberadamente (docs/02-architecture/database.md, sección 40):
      // hay que limpiar las cuentas de prueba antes de poder borrar el
      // usuario, igual que se requeriría en producción.
      await db.delete(financialAccounts).where(eq(financialAccounts.userId, testUserId));
      const { error } = await admin.auth.admin.deleteUser(testUserId);
      if (error) {
        // No dejar pasar en silencio una limpieza fallida (dejaría un
        // usuario huérfano en Supabase Auth para siempre).
        throw error;
      }
    }
  });

  it("crea una cuenta y aparece en el listado con saldo 0 (sin movimientos)", async () => {
    const { accountId } = await createAccount(testUserId, {
      name: "BBVA Nómina",
      accountType: "BANK_ACCOUNT",
      currencyCode: "MXN",
    });

    const accounts = await listAccounts(testUserId);
    const created = accounts.find((a) => a.accountId === accountId);

    expect(created).toBeDefined();
    expect(created?.balance).toBe("0");
    expect(created?.status).toBe("ACTIVE");
  });

  it("el detalle solo es visible para el usuario propietario (RN-ACC-008)", async () => {
    const { accountId } = await createAccount(testUserId, {
      name: "Cuenta privada",
      accountType: "CASH",
      currencyCode: "MXN",
    });

    const ownDetail = await getAccountDetail(testUserId, accountId);
    expect(ownDetail).not.toBeNull();

    const otherUsersDetail = await getAccountDetail(
      "00000000-0000-0000-0000-000000000000",
      accountId,
    );
    expect(otherUsersDetail).toBeNull();
  });

  it("archiva una cuenta y una segunda vez falla con ALREADY_ARCHIVED (RN-ACC-004/005)", async () => {
    const { accountId } = await createAccount(testUserId, {
      name: "Cuenta a archivar",
      accountType: "CASH",
      currencyCode: "MXN",
    });

    const first = await archiveAccount(testUserId, accountId);
    expect(first.ok).toBe(true);

    const detail = await getAccountDetail(testUserId, accountId);
    expect(detail?.status).toBe("ARCHIVED");

    const second = await archiveAccount(testUserId, accountId);
    expect(second.ok).toBe(false);
    if (!second.ok) {
      expect(second.error.code).toBe("ALREADY_ARCHIVED");
    }
  });
});

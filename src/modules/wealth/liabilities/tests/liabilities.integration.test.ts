/**
 * Prueba de integración: requiere el stack local de Supabase corriendo
 * (`pnpm supabase:start`). Ver
 * ../../../planning/budgets/tests/budgets.integration.test.ts para el
 * patrón de limpieza (ON DELETE RESTRICT hacia auth.users).
 */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createClient } from "@supabase/supabase-js";
import { eq, inArray } from "drizzle-orm";
import { db } from "@/infrastructure/database/client";
import {
  assetLiabilities,
  assetValuations,
  assets,
  liabilities,
  liabilityBalanceHistory,
} from "@/infrastructure/database/schema";
import { createAsset } from "@/modules/wealth/assets/application/create-asset";
import { createLiability } from "../application/create-liability";
import { listLiabilities } from "../application/list-liabilities";
import { getLiabilityDetail } from "../application/get-liability-detail";
import { updateLiability } from "../application/update-liability";
import { registerBalance } from "../application/register-balance";
import { linkLiabilityToAsset } from "../application/link-liability-to-asset";
import { payOffLiability } from "../application/pay-off-liability";
import { cancelLiability } from "../application/cancel-liability";

const admin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
);

const OTHER_USER_ID = "00000000-0000-0000-0000-000000000000";

let testUserId: string;

describe("Liabilities", () => {
  beforeAll(async () => {
    const { data, error } = await admin.auth.admin.createUser({
      email: `test-liabilities-${Date.now()}@example.com`,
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
      const ownLiabilities = await db
        .select({ liabilityId: liabilities.liabilityId })
        .from(liabilities)
        .where(eq(liabilities.userId, testUserId));
      const ownLiabilityIds = ownLiabilities.map((row) => row.liabilityId);
      if (ownLiabilityIds.length > 0) {
        await db
          .delete(assetLiabilities)
          .where(inArray(assetLiabilities.liabilityId, ownLiabilityIds));
      }
      await db
        .delete(liabilityBalanceHistory)
        .where(eq(liabilityBalanceHistory.userId, testUserId));
      await db.delete(liabilities).where(eq(liabilities.userId, testUserId));
      await db.delete(assetValuations).where(eq(assetValuations.userId, testUserId));
      await db.delete(assets).where(eq(assets.userId, testUserId));
      const { error } = await admin.auth.admin.deleteUser(testUserId);
      if (error) {
        throw error;
      }
    }
  });

  it("registra un pasivo con su saldo inicial (CA-LIA-001)", async () => {
    const created = await createLiability(testUserId, {
      name: "Hipoteca — Casa",
      liabilityType: "MORTGAGE",
      currencyCode: "MXN",
      initialBalance: "1900000.00",
      initialBalanceDate: "2026-08-01",
    });
    expect(created.ok).toBe(true);
    if (!created.ok) return;

    const detail = await getLiabilityDetail(testUserId, created.value.liabilityId);
    expect(detail?.outstandingBalance).toBe("1900000.0000");
    expect(detail?.balanceHistory).toHaveLength(1);
    expect(detail?.status).toBe("ACTIVE");
  });

  it("actualiza el saldo pendiente sin perder el historial (CA-LIA-002, CA-LIA-003)", async () => {
    const created = await createLiability(testUserId, {
      name: "Crédito automotriz",
      liabilityType: "AUTO_LOAN",
      currencyCode: "MXN",
      initialBalance: "185000.00",
      initialBalanceDate: "2026-01-01",
    });
    if (!created.ok) throw new Error("setup falló");

    const registered = await registerBalance(testUserId, created.value.liabilityId, {
      balanceDate: "2026-08-01",
      outstandingBalance: "150000.00",
      source: "PAYMENT",
    });
    expect(registered.ok).toBe(true);

    const detail = await getLiabilityDetail(testUserId, created.value.liabilityId);
    expect(detail?.outstandingBalance).toBe("150000.0000");
    expect(detail?.balanceHistory).toHaveLength(2);
  });

  it("asocia un activo relacionado y puede reemplazar la asociación", async () => {
    const { assetId: house } = await createAsset(testUserId, {
      name: "Casa relacionada",
      assetType: "REAL_ESTATE",
      currencyCode: "MXN",
      initialValue: "3000000.00",
      initialValuationDate: "2026-01-01",
    });
    const { assetId: otherAsset } = await createAsset(testUserId, {
      name: "Otro inmueble",
      assetType: "REAL_ESTATE",
      currencyCode: "MXN",
      initialValue: "1000000.00",
      initialValuationDate: "2026-01-01",
    });

    const created = await createLiability(testUserId, {
      name: "Hipoteca relacionada",
      liabilityType: "MORTGAGE",
      currencyCode: "MXN",
      initialBalance: "1000000.00",
      initialBalanceDate: "2026-01-01",
      relatedAssetId: house,
    });
    if (!created.ok) throw new Error("setup falló");

    const detailBefore = await getLiabilityDetail(testUserId, created.value.liabilityId);
    expect(detailBefore?.relatedAssetId).toBe(house);

    const relinked = await linkLiabilityToAsset(
      testUserId,
      created.value.liabilityId,
      otherAsset,
    );
    expect(relinked.ok).toBe(true);

    const detailAfter = await getLiabilityDetail(testUserId, created.value.liabilityId);
    expect(detailAfter?.relatedAssetId).toBe(otherAsset);
  });

  it("edita un pasivo sin alterar su historial de saldo", async () => {
    const created = await createLiability(testUserId, {
      name: "Nombre original",
      liabilityType: "PERSONAL_LOAN",
      currencyCode: "MXN",
      initialBalance: "35000.00",
      initialBalanceDate: "2026-01-01",
    });
    if (!created.ok) throw new Error("setup falló");

    const updateResult = await updateLiability(testUserId, created.value.liabilityId, {
      name: "Nombre editado",
      liabilityType: "FAMILY_LOAN",
    });
    expect(updateResult.ok).toBe(true);

    const detail = await getLiabilityDetail(testUserId, created.value.liabilityId);
    expect(detail?.name).toBe("Nombre editado");
    expect(detail?.liabilityType).toBe("FAMILY_LOAN");
    expect(detail?.outstandingBalance).toBe("35000.0000");
  });

  it("liquida y cancela un pasivo, quedando fuera del listado ACTIVE (CA-LIA-004)", async () => {
    const paidOff = await createLiability(testUserId, {
      name: "Préstamo a liquidar",
      liabilityType: "PERSONAL_LOAN",
      currencyCode: "MXN",
      initialBalance: "0",
      initialBalanceDate: "2026-08-01",
    });
    if (!paidOff.ok) throw new Error("setup falló");

    const payOffResult = await payOffLiability(testUserId, paidOff.value.liabilityId);
    expect(payOffResult.ok).toBe(true);

    const cancelled = await createLiability(testUserId, {
      name: "Préstamo a cancelar",
      liabilityType: "OTHER",
      currencyCode: "MXN",
      initialBalance: "500.00",
      initialBalanceDate: "2026-08-01",
    });
    if (!cancelled.ok) throw new Error("setup falló");
    const cancelResult = await cancelLiability(testUserId, cancelled.value.liabilityId);
    expect(cancelResult.ok).toBe(true);

    const activeOnly = await listLiabilities(testUserId, { status: "ACTIVE" });
    expect(
      activeOnly.find((l) => l.liabilityId === paidOff.value.liabilityId),
    ).toBeUndefined();
    expect(
      activeOnly.find((l) => l.liabilityId === cancelled.value.liabilityId),
    ).toBeUndefined();

    const paidDetail = await getLiabilityDetail(testUserId, paidOff.value.liabilityId);
    expect(paidDetail?.status).toBe("PAID");
    const cancelledDetail = await getLiabilityDetail(
      testUserId,
      cancelled.value.liabilityId,
    );
    expect(cancelledDetail?.status).toBe("CANCELLED");
  });

  it("un pasivo solo es visible para su propietario (RN-LIA-009, CA-LIA-006)", async () => {
    const created = await createLiability(testUserId, {
      name: "Pasivo privado",
      liabilityType: "OTHER",
      currencyCode: "MXN",
      initialBalance: "100.00",
      initialBalanceDate: "2026-01-01",
    });
    if (!created.ok) throw new Error("setup falló");

    const ownDetail = await getLiabilityDetail(testUserId, created.value.liabilityId);
    expect(ownDetail).not.toBeNull();

    const otherDetail = await getLiabilityDetail(
      OTHER_USER_ID,
      created.value.liabilityId,
    );
    expect(otherDetail).toBeNull();
  });
});

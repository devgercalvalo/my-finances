/**
 * Prueba de integración: requiere el stack local de Supabase corriendo
 * (`pnpm supabase:start`). Ver
 * ../../../planning/budgets/tests/budgets.integration.test.ts para el
 * patrón de limpieza (ON DELETE RESTRICT hacia auth.users).
 */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createClient } from "@supabase/supabase-js";
import { eq } from "drizzle-orm";
import { db } from "@/infrastructure/database/client";
import { assetValuations, assets } from "@/infrastructure/database/schema";
import { createAsset } from "../application/create-asset";
import { listAssets } from "../application/list-assets";
import { getAssetDetail } from "../application/get-asset-detail";
import { updateAsset } from "../application/update-asset";
import { registerValuation } from "../application/register-valuation";
import { markAssetSold } from "../application/mark-asset-sold";
import { disposeAsset } from "../application/dispose-asset";

const admin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
);

const OTHER_USER_ID = "00000000-0000-0000-0000-000000000000";

let testUserId: string;

describe("Assets", () => {
  beforeAll(async () => {
    const { data, error } = await admin.auth.admin.createUser({
      email: `test-assets-${Date.now()}@example.com`,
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
      await db.delete(assetValuations).where(eq(assetValuations.userId, testUserId));
      await db.delete(assets).where(eq(assets.userId, testUserId));
      const { error } = await admin.auth.admin.deleteUser(testUserId);
      if (error) {
        throw error;
      }
    }
  });

  it("registra un activo con su primera valuación (CA-AST-001)", async () => {
    const { assetId } = await createAsset(testUserId, {
      name: "Casa Familiar",
      assetType: "REAL_ESTATE",
      currencyCode: "MXN",
      acquisitionDate: "2019-03-10",
      acquisitionValue: "2800000.00",
      initialValue: "3250000.00",
      initialValuationDate: "2026-06-01",
    });

    const detail = await getAssetDetail(testUserId, assetId);
    expect(detail?.currentValue).toBe("3250000.0000");
    expect(detail?.valuations).toHaveLength(1);
    expect(detail?.status).toBe("ACTIVE");
  });

  it("una nueva valuación se vuelve el valor vigente sin perder las anteriores (CA-AST-002, CA-AST-003)", async () => {
    const { assetId } = await createAsset(testUserId, {
      name: "Mazda CX-5",
      assetType: "VEHICLE",
      currencyCode: "MXN",
      initialValue: "520000.00",
      initialValuationDate: "2024-01-01",
    });

    const registered = await registerValuation(testUserId, assetId, {
      valuationDate: "2026-06-01",
      value: "480000.00",
      source: "MARKET",
    });
    expect(registered.ok).toBe(true);

    const detail = await getAssetDetail(testUserId, assetId);
    expect(detail?.currentValue).toBe("480000.0000");
    expect(detail?.valuations).toHaveLength(2);
    // La valuación original sigue disponible en el historial.
    expect(detail?.valuations.some((v) => v.value === "520000.0000")).toBe(true);
  });

  it("un activo vendido deja de aparecer entre los activos ACTIVE conservando su historial (CA-AST-004)", async () => {
    const { assetId } = await createAsset(testUserId, {
      name: "CETES",
      assetType: "INVESTMENT",
      currencyCode: "MXN",
      initialValue: "150000.00",
      initialValuationDate: "2026-01-01",
    });

    const sold = await markAssetSold(testUserId, assetId);
    expect(sold.ok).toBe(true);

    const activeOnly = await listAssets(testUserId, { status: "ACTIVE" });
    expect(activeOnly.find((a) => a.assetId === assetId)).toBeUndefined();

    const detail = await getAssetDetail(testUserId, assetId);
    expect(detail?.status).toBe("SOLD");
    expect(detail?.valuations).toHaveLength(1);
  });

  it("un activo dado de baja también deja de contar como ACTIVE", async () => {
    const { assetId } = await createAsset(testUserId, {
      name: "Auto siniestrado",
      assetType: "VEHICLE",
      currencyCode: "MXN",
      initialValue: "50000.00",
      initialValuationDate: "2026-01-01",
    });

    await disposeAsset(testUserId, assetId);

    const detail = await getAssetDetail(testUserId, assetId);
    expect(detail?.status).toBe("DISPOSED");
  });

  it("edita un activo sin alterar su historial de valuaciones", async () => {
    const { assetId } = await createAsset(testUserId, {
      name: "Nombre original",
      assetType: "OTHER",
      currencyCode: "MXN",
      initialValue: "1000.00",
      initialValuationDate: "2026-01-01",
    });

    const updateResult = await updateAsset(testUserId, assetId, {
      name: "Nombre editado",
      assetType: "BUSINESS",
    });
    expect(updateResult.ok).toBe(true);

    const detail = await getAssetDetail(testUserId, assetId);
    expect(detail?.name).toBe("Nombre editado");
    expect(detail?.assetType).toBe("BUSINESS");
    expect(detail?.currentValue).toBe("1000.0000");
  });

  it("un activo solo es visible para su propietario (RN-AST-007, CA-AST-005)", async () => {
    const { assetId } = await createAsset(testUserId, {
      name: "Activo privado",
      assetType: "OTHER",
      currencyCode: "MXN",
      initialValue: "100.00",
      initialValuationDate: "2026-01-01",
    });

    const ownDetail = await getAssetDetail(testUserId, assetId);
    expect(ownDetail).not.toBeNull();

    const otherDetail = await getAssetDetail(OTHER_USER_ID, assetId);
    expect(otherDetail).toBeNull();
  });
});

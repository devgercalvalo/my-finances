/**
 * Prueba de integración: requiere el stack local de Supabase corriendo
 * (`pnpm supabase:start`). Crea y elimina un usuario de prueba real vía la
 * API admin, para no depender de mocks sobre una regla que existe
 * precisamente para garantizar integridad referencial real
 * (RN-AUTH-009, docs/03-features/authentication.md).
 */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createClient } from "@supabase/supabase-js";
import { eq } from "drizzle-orm";
import { db } from "@/infrastructure/database/client";
import { userFinancialProfiles } from "@/infrastructure/database/schema";
import { initializeFinancialProfile } from "../application/initialize-financial-profile";

const admin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
);

let testUserId: string;

describe("initializeFinancialProfile", () => {
  beforeAll(async () => {
    const { data, error } = await admin.auth.admin.createUser({
      email: `test-${Date.now()}@example.com`,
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
      const { error } = await admin.auth.admin.deleteUser(testUserId);
      if (error) {
        throw error;
      }
    }
  });

  it("crea el perfil financiero con los valores por defecto", async () => {
    await initializeFinancialProfile(testUserId);

    const [profile] = await db
      .select()
      .from(userFinancialProfiles)
      .where(eq(userFinancialProfiles.userId, testUserId));

    expect(profile).toBeDefined();
    expect(profile.baseCurrency).toBe("MXN");
    expect(profile.locale).toBe("es-MX");
    expect(profile.timeZone).toBe("America/Mexico_City");
    expect(profile.status).toBe("ACTIVE");
  });

  it("es idempotente: llamarla dos veces no falla ni duplica (RN-AUTH-009)", async () => {
    await initializeFinancialProfile(testUserId);
    await initializeFinancialProfile(testUserId);

    const rows = await db
      .select()
      .from(userFinancialProfiles)
      .where(eq(userFinancialProfiles.userId, testUserId));

    expect(rows).toHaveLength(1);
  });
});

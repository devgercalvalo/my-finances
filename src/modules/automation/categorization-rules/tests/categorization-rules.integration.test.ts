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
  categorizationRules,
  financialCategories,
} from "@/infrastructure/database/schema";
import { createCategory } from "@/modules/money/categories/application/create-category";
import { createRule } from "../application/create-rule";
import { listRules } from "../application/list-rules";
import { deleteRule } from "../application/delete-rule";
import { suggestCategory } from "../application/suggest-category";

const admin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
);

let testUserId: string;
let transporteId: string;

describe("Categorization rules", () => {
  beforeAll(async () => {
    const { data, error } = await admin.auth.admin.createUser({
      email: `test-categorization-rules-${Date.now()}@example.com`,
      password: "test-password-123",
      email_confirm: true,
    });
    if (error || !data.user) {
      throw error ?? new Error("No se pudo crear el usuario de prueba.");
    }
    testUserId = data.user.id;

    const transporte = await createCategory(testUserId, {
      name: `Transporte ${Date.now()}`,
      categoryType: "EXPENSE",
    });
    if (!transporte.ok) throw new Error("no se pudo crear categoría");
    transporteId = transporte.value.categoryId;
  });

  afterAll(async () => {
    if (testUserId) {
      await db
        .delete(categorizationRules)
        .where(eq(categorizationRules.userId, testUserId));
      await db
        .delete(financialCategories)
        .where(eq(financialCategories.userId, testUserId));
      const { error } = await admin.auth.admin.deleteUser(testUserId);
      if (error) {
        throw error;
      }
    }
  });

  it("crea, lista y elimina una regla (CA-CAT-RULE-001/003)", async () => {
    const created = await createRule(testUserId, {
      matchText: "Uber",
      categoryId: transporteId,
    });
    expect(created.ok).toBe(true);
    if (!created.ok) return;

    const rules = await listRules(testUserId);
    expect(rules).toHaveLength(1);
    expect(rules[0]?.matchText).toBe("Uber");
    expect(rules[0]?.categoryName).toContain("Transporte");

    const deleted = await deleteRule(testUserId, created.value.ruleId);
    expect(deleted.ok).toBe(true);
    expect(await listRules(testUserId)).toHaveLength(0);
  });

  it("rechaza crear una regla con una categoría que no existe/no es propia", async () => {
    const result = await createRule(testUserId, {
      matchText: "Netflix",
      categoryId: "00000000-0000-0000-0000-000000000000",
    });
    expect(result.ok).toBe(false);
  });

  it("sugiere la categoría de la regla más antigua que coincide, sin distinguir mayúsculas/minúsculas (RN-CAT-RULE-002)", async () => {
    const created = await createRule(testUserId, {
      matchText: "uber",
      categoryId: transporteId,
    });
    expect(created.ok).toBe(true);

    const suggestion = await suggestCategory(
      testUserId,
      "Viaje en UBER a casa",
      "EXPENSE",
    );
    expect(suggestion).toBe(transporteId);

    // No aplica a un tipo distinto al de la categoría de la regla.
    const wrongType = await suggestCategory(testUserId, "Viaje en UBER a casa", "INCOME");
    expect(wrongType).toBeNull();

    // Sin coincidencia, no sugiere nada.
    const noMatch = await suggestCategory(testUserId, "Renta del depa", "EXPENSE");
    expect(noMatch).toBeNull();
  });
});

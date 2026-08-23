/**
 * Prueba de integración: requiere el stack local de Supabase corriendo
 * (`pnpm supabase:start`). Ver
 * ../../accounts/tests/accounts.integration.test.ts para el patrón de
 * limpieza (financial_categories.user_id también usa ON DELETE RESTRICT).
 */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createClient } from "@supabase/supabase-js";
import { eq } from "drizzle-orm";
import { db } from "@/infrastructure/database/client";
import { financialCategories } from "@/infrastructure/database/schema";
import { createCategory } from "../application/create-category";
import { listCategories } from "../application/list-categories";
import { updateCategory } from "../application/update-category";
import { setCategoryStatus } from "../application/set-category-status";

const admin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
);

let testUserId: string;

describe("Categories", () => {
  beforeAll(async () => {
    const { data, error } = await admin.auth.admin.createUser({
      email: `test-categories-${Date.now()}@example.com`,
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
        .delete(financialCategories)
        .where(eq(financialCategories.userId, testUserId));
      const { error } = await admin.auth.admin.deleteUser(testUserId);
      if (error) {
        throw error;
      }
    }
  });

  it("crea una categoría raíz y una subcategoría, y aparecen anidadas en el árbol", async () => {
    const root = await createCategory(testUserId, {
      name: "Alimentación",
      categoryType: "EXPENSE",
    });
    expect(root.ok).toBe(true);
    if (!root.ok) return;

    const child = await createCategory(testUserId, {
      name: "Supermercado",
      categoryType: "EXPENSE",
      parentCategoryId: root.value.categoryId,
    });
    expect(child.ok).toBe(true);

    const tree = await listCategories(testUserId, { categoryType: "EXPENSE" });
    const rootNode = tree.find((n) => n.categoryId === root.value.categoryId);

    expect(rootNode).toBeDefined();
    expect(rootNode?.children.map((c) => c.name)).toContain("Supermercado");
  });

  it("rechaza una subcategoría de tipo distinto al padre (RN-CAT-003)", async () => {
    const root = await createCategory(testUserId, {
      name: "Nómina",
      categoryType: "INCOME",
    });
    expect(root.ok).toBe(true);
    if (!root.ok) return;

    const mismatched = await createCategory(testUserId, {
      name: "Sub inválida",
      categoryType: "EXPENSE",
      parentCategoryId: root.value.categoryId,
    });

    expect(mismatched.ok).toBe(false);
    if (!mismatched.ok) {
      expect(mismatched.error.code).toBe("PARENT_TYPE_MISMATCH");
    }
  });

  it("rechaza un tercer nivel de jerarquía (RN-CAT-004)", async () => {
    const root = await createCategory(testUserId, {
      name: "Transporte",
      categoryType: "EXPENSE",
    });
    if (!root.ok) throw root.error;

    const child = await createCategory(testUserId, {
      name: "Gasolina",
      categoryType: "EXPENSE",
      parentCategoryId: root.value.categoryId,
    });
    if (!child.ok) throw child.error;

    const grandchild = await createCategory(testUserId, {
      name: "Nivel 3",
      categoryType: "EXPENSE",
      parentCategoryId: child.value.categoryId,
    });

    expect(grandchild.ok).toBe(false);
    if (!grandchild.ok) {
      expect(grandchild.error.code).toBe("MAX_DEPTH_EXCEEDED");
    }
  });

  it("rechaza un nombre duplicado en el mismo nivel (índice único)", async () => {
    await createCategory(testUserId, {
      name: "Entretenimiento",
      categoryType: "EXPENSE",
    });
    const duplicate = await createCategory(testUserId, {
      name: "entretenimiento",
      categoryType: "EXPENSE",
    });

    expect(duplicate.ok).toBe(false);
    if (!duplicate.ok) {
      expect(duplicate.error.code).toBe("DUPLICATE_NAME");
    }
  });

  it("desactiva una categoría y deja de aparecer en el filtro de activas (RN-CAT-007)", async () => {
    const created = await createCategory(testUserId, {
      name: "Servicios",
      categoryType: "EXPENSE",
    });
    if (!created.ok) throw created.error;

    const deactivated = await setCategoryStatus(
      testUserId,
      created.value.categoryId,
      "INACTIVE",
    );
    expect(deactivated.ok).toBe(true);

    const activeOnly = await listCategories(testUserId, {
      categoryType: "EXPENSE",
      status: "ACTIVE",
    });
    expect(
      activeOnly.find((n) => n.categoryId === created.value.categoryId),
    ).toBeUndefined();
  });

  it("editar el nombre no requiere cambiar el tipo (no se acepta como campo)", async () => {
    const created = await createCategory(testUserId, {
      name: "Educación",
      categoryType: "EXPENSE",
    });
    if (!created.ok) throw created.error;

    const updated = await updateCategory(testUserId, created.value.categoryId, {
      name: "Educación y cursos",
    });
    expect(updated.ok).toBe(true);
  });
});

import { describe, expect, it } from "vitest";
import { createCategorySchema } from "../presentation/schemas/create-category-schema";

describe("createCategorySchema", () => {
  it("acepta una categoría raíz válida", () => {
    const result = createCategorySchema.safeParse({
      name: "Alimentación",
      categoryType: "EXPENSE",
    });
    expect(result.success).toBe(true);
  });

  it("rechaza un nombre vacío", () => {
    const result = createCategorySchema.safeParse({ name: "", categoryType: "EXPENSE" });
    expect(result.success).toBe(false);
  });

  it("rechaza un tipo fuera del catálogo", () => {
    const result = createCategorySchema.safeParse({
      name: "Alimentación",
      categoryType: "TRANSFER",
    });
    expect(result.success).toBe(false);
  });

  it("acepta un parentCategoryId con formato UUID", () => {
    const result = createCategorySchema.safeParse({
      name: "Supermercado",
      categoryType: "EXPENSE",
      parentCategoryId: "3f2e6b10-1234-4abc-9def-123456789012",
    });
    expect(result.success).toBe(true);
  });

  it("rechaza un parentCategoryId con formato inválido", () => {
    const result = createCategorySchema.safeParse({
      name: "Supermercado",
      categoryType: "EXPENSE",
      parentCategoryId: "no-es-un-uuid",
    });
    expect(result.success).toBe(false);
  });
});

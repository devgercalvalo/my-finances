import { describe, expect, it } from "vitest";
import { isUniqueViolation } from "./postgres-error";

describe("isUniqueViolation", () => {
  it("detecta 23505 en el error de nivel superior", () => {
    expect(isUniqueViolation({ code: "23505" })).toBe(true);
  });

  it("detecta 23505 dentro de error.cause (envoltura de Drizzle ORM)", () => {
    expect(
      isUniqueViolation(new Error("Failed query", { cause: { code: "23505" } })),
    ).toBe(true);
  });

  it("no confunde otros códigos SQLSTATE", () => {
    expect(isUniqueViolation({ code: "23503" })).toBe(false);
  });

  it("no falla con errores sin código", () => {
    expect(isUniqueViolation(new Error("algo distinto"))).toBe(false);
    expect(isUniqueViolation(null)).toBe(false);
    expect(isUniqueViolation(undefined)).toBe(false);
  });
});

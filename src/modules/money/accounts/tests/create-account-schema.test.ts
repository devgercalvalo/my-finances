import { describe, expect, it } from "vitest";
import { createAccountSchema } from "../presentation/schemas/create-account-schema";

describe("createAccountSchema", () => {
  it("acepta una cuenta válida", () => {
    const result = createAccountSchema.safeParse({
      name: "BBVA Nómina",
      accountType: "BANK_ACCOUNT",
      currencyCode: "MXN",
    });
    expect(result.success).toBe(true);
  });

  it("rechaza un nombre vacío", () => {
    const result = createAccountSchema.safeParse({
      name: "",
      accountType: "BANK_ACCOUNT",
      currencyCode: "MXN",
    });
    expect(result.success).toBe(false);
  });

  it("rechaza un tipo de cuenta fuera del catálogo (RN-ACC)", () => {
    const result = createAccountSchema.safeParse({
      name: "Cuenta",
      accountType: "LOAN_ACCOUNT",
      currencyCode: "MXN",
    });
    expect(result.success).toBe(false);
  });

  it("rechaza un código de moneda inválido", () => {
    const result = createAccountSchema.safeParse({
      name: "Cuenta",
      accountType: "CASH",
      currencyCode: "mx",
    });
    expect(result.success).toBe(false);
  });

  it("normaliza la moneda a mayúsculas", () => {
    const result = createAccountSchema.safeParse({
      name: "Cuenta",
      accountType: "CASH",
      currencyCode: "mxn",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.currencyCode).toBe("MXN");
    }
  });

  it("rechaza una fecha de apertura futura", () => {
    const futureDate = new Date();
    futureDate.setFullYear(futureDate.getFullYear() + 1);

    const result = createAccountSchema.safeParse({
      name: "Cuenta",
      accountType: "CASH",
      currencyCode: "MXN",
      openedOn: futureDate.toISOString().slice(0, 10),
    });
    expect(result.success).toBe(false);
  });
});

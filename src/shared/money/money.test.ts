import { describe, expect, it } from "vitest";
import { Money } from "./money";

describe("Money", () => {
  it("suma dos montos de la misma moneda", () => {
    const a = Money.fromDecimalString("100.50", "MXN");
    const b = Money.fromDecimalString("25.25", "MXN");

    expect(a.add(b).toDecimalString()).toBe("125.7500");
  });

  it("resta dos montos de la misma moneda", () => {
    const a = Money.fromDecimalString("100.00", "MXN");
    const b = Money.fromDecimalString("150.00", "MXN");

    expect(a.subtract(b).toDecimalString()).toBe("-50.0000");
  });

  it("rechaza operar montos de monedas distintas", () => {
    const mxn = Money.fromDecimalString("100.00", "MXN");
    const usd = Money.fromDecimalString("100.00", "USD");

    expect(() => mxn.add(usd)).toThrow();
  });

  it("una transferencia entre cuentas de la misma moneda suma cero (ADR-002)", () => {
    const outgoing = Money.fromDecimalString("-5000.00", "MXN");
    const incoming = Money.fromDecimalString("5000.00", "MXN");

    expect(outgoing.add(incoming).isZero()).toBe(true);
  });

  it("preserva precisión de 4 decimales sin usar punto flotante", () => {
    const a = Money.fromDecimalString("0.1", "MXN");
    const b = Money.fromDecimalString("0.2", "MXN");

    // Con `number` esto daría 0.30000000000000004.
    expect(a.add(b).toDecimalString()).toBe("0.3000");
  });

  it("rechaza un monto no numérico", () => {
    expect(() => Money.fromDecimalString("abc", "MXN")).toThrow();
  });

  it("rechaza un código de moneda inválido", () => {
    expect(() => Money.fromDecimalString("100.00", "mxn")).toThrow();
  });

  it("compara montos sin punto flotante", () => {
    const a = Money.fromDecimalString("0.3", "MXN");
    expect(
      a.compareTo(
        Money.fromDecimalString("0.1", "MXN").add(Money.fromDecimalString("0.2", "MXN")),
      ),
    ).toBe(0);
    expect(Money.fromDecimalString("-5", "MXN").compareTo(a)).toBeLessThan(0);
    expect(a.compareTo(Money.fromDecimalString("-5", "MXN"))).toBeGreaterThan(0);
    expect(() => a.compareTo(Money.fromDecimalString("1", "USD"))).toThrow();
  });
});

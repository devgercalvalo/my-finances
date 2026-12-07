import { describe, expect, it } from "vitest";
import { sortAccountsByBalanceDesc } from "../domain/account-order";

const account = (name: string, balance: string, currencyCode = "MXN") => ({
  name,
  balance,
  currencyCode,
});

describe("sortAccountsByBalanceDesc", () => {
  it("ordena de mayor a menor saldo, con las deudas al final", () => {
    const sorted = sortAccountsByBalanceDesc([
      account("Ahorro", "12400.0000"),
      account("BBVA Azul", "-9346.2000"),
      account("Efectivo", "0.0000"),
      account("Nómina", "175533.0000"),
      account("Amex", "-20000.0000"),
    ]);
    expect(sorted.map((a) => a.name)).toEqual([
      "Nómina",
      "Ahorro",
      "Efectivo",
      "BBVA Azul",
      "Amex",
    ]);
  });

  it("compara decimales con precisión exacta y desempata por nombre", () => {
    const sorted = sortAccountsByBalanceDesc([
      account("B", "0.3000"),
      account("C", "0.1000"),
      account("A", "0.3000"),
      account("D", "0.2001"),
    ]);
    expect(sorted.map((a) => a.name)).toEqual(["A", "B", "D", "C"]);
  });

  it("no mezcla monedas: agrupa por moneda", () => {
    const sorted = sortAccountsByBalanceDesc([
      account("Dólares", "10.0000", "USD"),
      account("Pesos", "5.0000", "MXN"),
    ]);
    expect(sorted.map((a) => a.name)).toEqual(["Pesos", "Dólares"]);
  });

  it("no modifica la lista original", () => {
    const original = [account("A", "1.0000"), account("B", "2.0000")];
    sortAccountsByBalanceDesc(original);
    expect(original.map((a) => a.name)).toEqual(["A", "B"]);
  });
});

import { describe, expect, it } from "vitest";
import {
  normalizePeriod,
  periodToDateRange,
  previousPeriod,
  shiftPeriod,
} from "./month-period";

describe("shiftPeriod", () => {
  it("avanza hacia el pasado cruzando el límite de año", () => {
    expect(shiftPeriod("2026-01", -6)).toBe("2025-07");
  });

  it("avanza hacia el futuro cruzando el límite de año", () => {
    expect(shiftPeriod("2026-11", 3)).toBe("2027-02");
  });

  it("con offset 0 devuelve el mismo periodo", () => {
    expect(shiftPeriod("2026-05", 0)).toBe("2026-05");
  });
});

describe("previousPeriod", () => {
  it("regresa un mes dentro del mismo año", () => {
    expect(previousPeriod("2026-08")).toBe("2026-07");
  });

  it("regresa a diciembre del año anterior al cruzar enero", () => {
    expect(previousPeriod("2026-01")).toBe("2025-12");
  });
});

describe("normalizePeriod", () => {
  it("acepta un periodo válido tal cual", () => {
    expect(normalizePeriod("2026-03")).toBe("2026-03");
  });

  it("ignora un periodo inválido y usa el mes actual", () => {
    expect(normalizePeriod("no-es-un-periodo")).toBe(normalizePeriod(undefined));
  });
});

describe("periodToDateRange", () => {
  it("calcula el primer y último día calendario del mes", () => {
    expect(periodToDateRange("2026-02")).toEqual({
      from: "2026-02-01",
      to: "2026-02-28",
    });
  });

  it("respeta años bisiestos", () => {
    expect(periodToDateRange("2024-02")).toEqual({
      from: "2024-02-01",
      to: "2024-02-29",
    });
  });
});

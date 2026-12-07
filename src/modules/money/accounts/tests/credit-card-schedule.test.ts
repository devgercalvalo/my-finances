import { describe, expect, it } from "vitest";
import {
  addDays,
  dayInMonth,
  isOccurrence,
  isValidCardDay,
  nextOccurrence,
} from "../domain/credit-card-schedule";

describe("credit card schedule (RN-CCR-001/002)", () => {
  it("usa el último día del mes cuando el día no existe", () => {
    expect(dayInMonth(2027, 2, 31)).toBe("2027-02-28");
    expect(dayInMonth(2028, 2, 30)).toBe("2028-02-29");
    expect(dayInMonth(2026, 4, 31)).toBe("2026-04-30");
    expect(dayInMonth(2026, 12, 5)).toBe("2026-12-05");
  });

  it("la próxima ocurrencia incluye hoy y salta de mes y de año", () => {
    expect(nextOccurrence("2026-12-05", 5)).toBe("2026-12-05");
    expect(nextOccurrence("2026-12-06", 5)).toBe("2027-01-05");
    expect(nextOccurrence("2027-01-31", 30)).toBe("2027-02-28");
  });

  it("detecta si una fecha es el día de corte/pago, con meses cortos", () => {
    expect(isOccurrence("2027-02-28", 31)).toBe(true);
    expect(isOccurrence("2027-02-27", 31)).toBe(false);
    expect(isOccurrence("2026-12-25", 25)).toBe(true);
  });

  it("suma días cruzando fin de mes y de año", () => {
    expect(addDays("2026-12-30", 3)).toBe("2027-01-02");
    expect(addDays("2027-02-26", 3)).toBe("2027-03-01");
  });

  it("valida que el día esté entre 1 y 31", () => {
    expect(isValidCardDay(1)).toBe(true);
    expect(isValidCardDay(31)).toBe(true);
    expect(isValidCardDay(0)).toBe(false);
    expect(isValidCardDay(32)).toBe(false);
    expect(isValidCardDay(1.5)).toBe(false);
  });
});

import { describe, expect, it } from "vitest";
import type { CreditCardScheduleItem } from "@/modules/money/accounts";
import { dueCreditCardReminders, localDateAndHour } from "../domain/due-reminders";

const bbva: CreditCardScheduleItem = {
  accountId: "acc-bbva",
  name: "BBVA",
  institutionName: null,
  schedule: { statementDay: 5, paymentDueDay: 25 },
};

describe("recordatorios de tarjeta (RN-CCR-004)", () => {
  it("avisa el día de corte", () => {
    const [reminder] = dueCreditCardReminders([bbva], "2026-12-05");
    expect(reminder.reminderType).toBe("STATEMENT_DAY");
    expect(reminder.payload.body).toBe(
      "Hoy es la fecha de corte de tu tarjeta BBVA. Entra a la aplicación y valida tu saldo.",
    );
    expect(reminder.payload.url).toBe("/accounts/acc-bbva");
  });

  it("avisa 3 días antes del pago, y solo ese día", () => {
    const [reminder] = dueCreditCardReminders([bbva], "2026-12-22");
    expect(reminder.reminderType).toBe("PAYMENT_DUE_SOON");
    expect(reminder.payload.body).toBe("Tienes 3 días para pagar tu tarjeta BBVA.");
    expect(dueCreditCardReminders([bbva], "2026-12-21")).toEqual([]);
    expect(dueCreditCardReminders([bbva], "2026-12-23")).toEqual([]);
  });

  it("el aviso de pago cruza de mes y respeta meses cortos", () => {
    const card = { ...bbva, schedule: { statementDay: 10, paymentDueDay: 31 } };
    // 31 en febrero 2027 cae el 28 → aviso el 25 de febrero.
    expect(dueCreditCardReminders([card], "2027-02-25")[0]?.reminderType).toBe(
      "PAYMENT_DUE_SOON",
    );
    const early = { ...bbva, schedule: { statementDay: 20, paymentDueDay: 2 } };
    // pago el 2 de enero → aviso el 30 de diciembre.
    expect(dueCreditCardReminders([early], "2026-12-30")[0]?.reminderType).toBe(
      "PAYMENT_DUE_SOON",
    );
  });

  it("ignora tarjetas sin días capturados", () => {
    expect(dueCreditCardReminders([{ ...bbva, schedule: null }], "2026-12-05")).toEqual(
      [],
    );
  });

  it("calcula fecha y hora en la zona del usuario, no la del servidor", () => {
    // 2026-12-05 14:30 UTC = 08:30 en Ciudad de México (UTC-6).
    expect(
      localDateAndHour(new Date("2026-12-05T14:30:00Z"), "America/Mexico_City"),
    ).toEqual({
      date: "2026-12-05",
      hour: 8,
    });
    // 2026-12-06 03:00 UTC = 21:00 del día anterior en CDMX.
    expect(
      localDateAndHour(new Date("2026-12-06T03:00:00Z"), "America/Mexico_City"),
    ).toEqual({
      date: "2026-12-05",
      hour: 21,
    });
  });
});

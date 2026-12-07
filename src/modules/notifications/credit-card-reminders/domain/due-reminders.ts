import {
  addDays,
  isOccurrence,
  type CreditCardScheduleItem,
} from "@/modules/money/accounts";
import type { PushPayload } from "@/modules/notifications/push";

/** RN-CCR-003: hora local a partir de la cual se envían los recordatorios. */
export const REMINDER_HOUR = 9;
/** RN-CCR-004: días de anticipación del aviso de pago. */
export const PAYMENT_REMINDER_DAYS_BEFORE = 3;

export type ReminderType = "STATEMENT_DAY" | "PAYMENT_DUE_SOON";

export type DueReminder = {
  accountId: string;
  reminderType: ReminderType;
  payload: PushPayload;
};

/**
 * Recordatorios que tocan `today` (fecha local del usuario) para sus
 * tarjetas (docs/03-features/credit-card-reminders.md, RN-CCR-004):
 * - el día de corte;
 * - 3 días antes del día límite de pago.
 * Las tarjetas sin días capturados no generan nada.
 */
export function dueCreditCardReminders(
  cards: CreditCardScheduleItem[],
  today: string,
): DueReminder[] {
  const paymentDate = addDays(today, PAYMENT_REMINDER_DAYS_BEFORE);
  const reminders: DueReminder[] = [];

  for (const card of cards) {
    if (!card.schedule) continue;
    const url = `/accounts/${card.accountId}`;

    if (isOccurrence(today, card.schedule.statementDay)) {
      reminders.push({
        accountId: card.accountId,
        reminderType: "STATEMENT_DAY",
        payload: {
          title: `Fecha de corte: ${card.name}`,
          body: `Hoy es la fecha de corte de tu tarjeta ${card.name}. Entra a la aplicación y valida tu saldo.`,
          url,
          tag: `STATEMENT_DAY-${card.accountId}-${today}`,
        },
      });
    }

    if (isOccurrence(paymentDate, card.schedule.paymentDueDay)) {
      reminders.push({
        accountId: card.accountId,
        reminderType: "PAYMENT_DUE_SOON",
        payload: {
          title: `Pago de tarjeta: ${card.name}`,
          body: `Tienes ${PAYMENT_REMINDER_DAYS_BEFORE} días para pagar tu tarjeta ${card.name}.`,
          url,
          tag: `PAYMENT_DUE_SOON-${card.accountId}-${paymentDate}`,
        },
      });
    }
  }
  return reminders;
}

/** Fecha (`YYYY-MM-DD`) y hora (0–23) locales de `now` en `timeZone`. */
export function localDateAndHour(
  now: Date,
  timeZone: string,
): { date: string; hour: number } {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(now)
      .map((part) => [part.type, part.value]),
  );
  return { date: `${parts.year}-${parts.month}-${parts.day}`, hour: Number(parts.hour) };
}

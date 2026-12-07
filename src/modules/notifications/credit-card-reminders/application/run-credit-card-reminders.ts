import "server-only";
import { eq } from "drizzle-orm";
import { db } from "@/infrastructure/database/client";
import { reminderDeliveries } from "@/infrastructure/database/schema";
import { getUserTimeZone } from "@/modules/identity/authentication";
import { listCreditCardSchedules } from "@/modules/money/accounts";
import {
  listUsersWithPushSubscriptions,
  sendPushToUser,
} from "@/modules/notifications/push";
import {
  dueCreditCardReminders,
  localDateAndHour,
  REMINDER_HOUR,
} from "../domain/due-reminders";

export type ReminderRunSummary = { usersChecked: number; sent: number };

/**
 * Envía los recordatorios de corte y pago que tocan hoy
 * (docs/03-features/credit-card-reminders.md). Lo dispara el cron de la Pi
 * cada hora; es idempotente:
 * - antes de la hora local REMINDER_HOUR no hace nada;
 * - cada recordatorio se "reclama" en `reminder_deliveries` (único por
 *   tarjeta + tipo + fecha) y solo se envía si el reclamo fue nuevo, así que
 *   varias ejecuciones el mismo día nunca duplican avisos, y si la Pi estuvo
 *   apagada a las 9:00 el aviso sale en la siguiente ejecución del día;
 * - si el envío no llegó a ningún dispositivo, el reclamo se libera y se
 *   reintenta en la siguiente ejecución.
 * Solo considera usuarios con algún dispositivo suscrito.
 */
export async function runCreditCardReminders(
  now = new Date(),
): Promise<ReminderRunSummary> {
  const userIds = await listUsersWithPushSubscriptions();
  let sent = 0;

  for (const userId of userIds) {
    const { date: today, hour } = localDateAndHour(now, await getUserTimeZone(userId));
    if (hour < REMINDER_HOUR) continue;

    const reminders = dueCreditCardReminders(
      await listCreditCardSchedules(userId),
      today,
    );

    for (const reminder of reminders) {
      const claimed = await db
        .insert(reminderDeliveries)
        .values({
          userId,
          accountId: reminder.accountId,
          reminderType: reminder.reminderType,
          reminderDate: today,
        })
        .onConflictDoNothing()
        .returning({ deliveryId: reminderDeliveries.deliveryId });

      if (claimed.length === 0) continue; // ya se envió hoy

      if ((await sendPushToUser(userId, reminder.payload)) > 0) {
        sent += 1;
      } else {
        // No llegó a ningún dispositivo (sin red, servicio de push caído…):
        // se libera el reclamo para reintentar en la siguiente ejecución.
        await db
          .delete(reminderDeliveries)
          .where(eq(reminderDeliveries.deliveryId, claimed[0].deliveryId));
      }
    }
  }

  return { usersChecked: userIds.length, sent };
}

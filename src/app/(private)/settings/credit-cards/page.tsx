import Link from "next/link";
import { requireAuthenticatedUser } from "@/infrastructure/auth/current-user";
import { Card } from "@/components/ui/card";
import { getUserTimeZone } from "@/modules/identity/authentication";
import { listCreditCardSchedules, nextOccurrence } from "@/modules/money/accounts";
import { CreditCardScheduleForm } from "@/modules/money/accounts/presentation/components/credit-card-schedule-form";
import {
  localDateAndHour,
  PAYMENT_REMINDER_DAYS_BEFORE,
  REMINDER_HOUR,
} from "@/modules/notifications/credit-card-reminders";
import { getPushConfig } from "@/modules/notifications/push";
import { PushNotificationsCard } from "@/modules/notifications/push/presentation/components/push-notifications-card";

/**
 * /settings/credit-cards — Día de corte, día de pago y notificaciones
 * (docs/03-features/credit-card-reminders.md).
 */
export default async function CreditCardsSettingsPage() {
  const user = await requireAuthenticatedUser();
  const [cards, timeZone] = await Promise.all([
    listCreditCardSchedules(user.userId),
    getUserTimeZone(user.userId),
  ]);
  const today = localDateAndHour(new Date(), timeZone).date;

  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold md:text-3xl">Tarjetas de crédito</h1>
        <p className="text-sm text-(--color-text-secondary)">
          Te avisaremos a las {REMINDER_HOUR}:00 am el día de corte y{" "}
          {PAYMENT_REMINDER_DAYS_BEFORE} días antes de la fecha límite de pago. Si un mes
          no tiene ese día, se usa el último día del mes.
        </p>
      </div>

      <PushNotificationsCard publicKey={getPushConfig()?.publicKey ?? null} />

      {cards.length === 0 ? (
        <p className="text-sm text-(--color-text-secondary)">
          No tienes tarjetas de crédito activas.{" "}
          <Link href="/accounts/new" className="underline">
            Crea una cuenta de tipo Tarjeta de crédito
          </Link>{" "}
          para configurar sus recordatorios.
        </p>
      ) : (
        <ul className="flex flex-col gap-4">
          {cards.map((card) => (
            <li key={card.accountId}>
              <Card className="flex flex-col gap-3">
                <div>
                  <h2 className="font-medium">{card.name}</h2>
                  <p className="text-sm text-(--color-text-secondary)">
                    {card.schedule
                      ? `Próximo corte: ${formatDate(nextOccurrence(today, card.schedule.statementDay))} · Próximo pago: ${formatDate(nextOccurrence(today, card.schedule.paymentDueDay))}`
                      : "Sin recordatorios: captura sus días para activarlos."}
                  </p>
                </div>
                <CreditCardScheduleForm
                  accountId={card.accountId}
                  schedule={card.schedule}
                />
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function formatDate(isoDate: string): string {
  return new Date(`${isoDate}T00:00:00`).toLocaleDateString("es-MX", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

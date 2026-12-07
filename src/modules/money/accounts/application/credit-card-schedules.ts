import { and, asc, eq } from "drizzle-orm";
import { db } from "@/infrastructure/database/client";
import { financialAccounts } from "@/infrastructure/database/schema";
import { err, ok, type Result } from "@/shared/domain/result";
import {
  AccountNotFoundError,
  InvalidCardDayError,
  NotACreditCardError,
} from "../domain/account-errors";
import { isValidCardDay, type CreditCardSchedule } from "../domain/credit-card-schedule";

export type CreditCardScheduleItem = {
  accountId: string;
  name: string;
  institutionName: string | null;
  /** `null` mientras el usuario no capture sus días. */
  schedule: CreditCardSchedule | null;
};

/**
 * Tarjetas de crédito activas del usuario con su día de corte y de pago
 * (docs/03-features/credit-card-reminders.md). Contrato público de Money que
 * consume Notifications para programar recordatorios.
 */
export async function listCreditCardSchedules(
  userId: string,
): Promise<CreditCardScheduleItem[]> {
  const rows = await db
    .select({
      accountId: financialAccounts.accountId,
      name: financialAccounts.name,
      institutionName: financialAccounts.institutionName,
      statementDay: financialAccounts.statementDay,
      paymentDueDay: financialAccounts.paymentDueDay,
    })
    .from(financialAccounts)
    .where(
      and(
        eq(financialAccounts.userId, userId),
        eq(financialAccounts.accountType, "CREDIT_CARD"),
        eq(financialAccounts.status, "ACTIVE"),
      ),
    )
    .orderBy(asc(financialAccounts.name));

  return rows.map(({ statementDay, paymentDueDay, ...card }) => ({
    ...card,
    schedule:
      statementDay !== null && paymentDueDay !== null
        ? { statementDay, paymentDueDay }
        : null,
  }));
}

/**
 * Guarda (o borra, con `null`) el día de corte y de pago de una tarjeta.
 * Solo aplica a cuentas CREDIT_CARD del propio usuario (RN-CCR-001); la base
 * de datos lo vuelve a garantizar con `chk_financial_accounts_card_days`.
 */
export async function setCreditCardSchedule(
  userId: string,
  accountId: string,
  schedule: CreditCardSchedule | null,
): Promise<
  Result<true, AccountNotFoundError | NotACreditCardError | InvalidCardDayError>
> {
  if (
    schedule &&
    !(isValidCardDay(schedule.statementDay) && isValidCardDay(schedule.paymentDueDay))
  ) {
    return err(new InvalidCardDayError());
  }

  const [account] = await db
    .select({ accountType: financialAccounts.accountType })
    .from(financialAccounts)
    .where(
      and(
        eq(financialAccounts.accountId, accountId),
        eq(financialAccounts.userId, userId),
      ),
    );

  if (!account) return err(new AccountNotFoundError());
  if (account.accountType !== "CREDIT_CARD") return err(new NotACreditCardError());

  await db
    .update(financialAccounts)
    .set({
      statementDay: schedule?.statementDay ?? null,
      paymentDueDay: schedule?.paymentDueDay ?? null,
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(financialAccounts.accountId, accountId),
        eq(financialAccounts.userId, userId),
      ),
    );

  return ok(true);
}

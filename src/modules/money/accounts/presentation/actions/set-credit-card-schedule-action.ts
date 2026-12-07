"use server";

import { revalidatePath } from "next/cache";
import { requireAuthenticatedUser } from "@/infrastructure/auth/current-user";
import { setCreditCardSchedule } from "../../application/credit-card-schedules";
import { creditCardScheduleSchema } from "../schemas/credit-card-schedule-schema";

export type SetCreditCardScheduleActionState = {
  error: string | null;
  success?: boolean;
};

export async function setCreditCardScheduleAction(
  accountId: string,
  _prevState: SetCreditCardScheduleActionState,
  formData: FormData,
): Promise<SetCreditCardScheduleActionState> {
  const parsed = creditCardScheduleSchema.safeParse({
    statementDay: formData.get("statementDay") ?? "",
    paymentDueDay: formData.get("paymentDueDay") ?? "",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Revisa los días capturados." };
  }

  const user = await requireAuthenticatedUser();
  const { statementDay, paymentDueDay } = parsed.data;

  const result = await setCreditCardSchedule(
    user.userId,
    accountId,
    statementDay !== null && paymentDueDay !== null
      ? { statementDay, paymentDueDay }
      : null,
  );

  if (!result.ok) {
    return { error: result.error.message };
  }

  revalidatePath("/settings/credit-cards");
  return { error: null, success: true };
}

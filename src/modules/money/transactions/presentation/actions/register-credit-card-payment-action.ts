"use server";

import { redirect } from "next/navigation";
import { requireAuthenticatedUser } from "@/infrastructure/auth/current-user";
import { registerCreditCardPayment } from "../../application/register-credit-card-payment";
import { registerCreditCardPaymentSchema } from "../schemas/register-credit-card-payment-schema";

export type RegisterCreditCardPaymentActionState = {
  error: string | null;
};

export async function registerCreditCardPaymentAction(
  _prevState: RegisterCreditCardPaymentActionState,
  formData: FormData,
): Promise<RegisterCreditCardPaymentActionState> {
  const parsed = registerCreditCardPaymentSchema.safeParse({
    sourceAccountId: formData.get("sourceAccountId"),
    creditCardAccountId: formData.get("creditCardAccountId"),
    amount: formData.get("amount"),
    operationDate: formData.get("operationDate"),
    description: formData.get("description"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Revisa los datos ingresados." };
  }

  const user = await requireAuthenticatedUser();

  const result = await registerCreditCardPayment(user.userId, parsed.data);

  if (!result.ok) {
    return { error: result.error.message };
  }

  redirect("/transactions");
}

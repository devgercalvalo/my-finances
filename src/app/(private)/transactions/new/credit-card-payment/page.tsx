import { requireAuthenticatedUser } from "@/infrastructure/auth/current-user";
import { listAccounts } from "@/modules/money/accounts";
import { RegisterCreditCardPaymentForm } from "@/modules/money/transactions/presentation/components/register-credit-card-payment-form";

export default async function RegisterCreditCardPaymentPage() {
  const user = await requireAuthenticatedUser();
  const accounts = await listAccounts(user.userId, { status: "ACTIVE" });

  const creditCards = accounts.filter((account) => account.accountType === "CREDIT_CARD");
  const sourceAccounts = accounts.filter(
    (account) => account.accountType !== "CREDIT_CARD",
  );

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold md:text-3xl">Pagar tarjeta</h1>
      <RegisterCreditCardPaymentForm
        sourceAccounts={sourceAccounts}
        creditCards={creditCards}
      />
    </div>
  );
}

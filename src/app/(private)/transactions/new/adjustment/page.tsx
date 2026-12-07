import { requireAuthenticatedUser } from "@/infrastructure/auth/current-user";
import { listAccounts } from "@/modules/money/accounts";
import { RegisterAdjustmentForm } from "@/modules/money/transactions/presentation/components/register-adjustment-form";

export default async function RegisterAdjustmentPage() {
  const user = await requireAuthenticatedUser();
  const accounts = await listAccounts(user.userId, { status: "ACTIVE" });

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold md:text-3xl">Ajustar saldo</h1>
      <RegisterAdjustmentForm accounts={accounts} />
    </div>
  );
}

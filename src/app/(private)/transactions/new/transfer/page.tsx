import { requireAuthenticatedUser } from "@/infrastructure/auth/current-user";
import { listAccounts } from "@/modules/money/accounts";
import { RegisterTransferForm } from "@/modules/money/transactions/presentation/components/register-transfer-form";

export default async function RegisterTransferPage() {
  const user = await requireAuthenticatedUser();
  const accounts = await listAccounts(user.userId, { status: "ACTIVE" });

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold md:text-3xl">Transferir</h1>
      <RegisterTransferForm accounts={accounts} />
    </div>
  );
}

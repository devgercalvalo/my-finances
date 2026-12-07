import { requireAuthenticatedUser } from "@/infrastructure/auth/current-user";
import { listAssets } from "@/modules/wealth/assets";
import { CreateLiabilityForm } from "@/modules/wealth/liabilities/presentation/components/create-liability-form";

export default async function NewLiabilityPage() {
  const user = await requireAuthenticatedUser();
  const assets = await listAssets(user.userId, { status: "ACTIVE" });

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold md:text-3xl">Nueva deuda</h1>
      <CreateLiabilityForm assets={assets} />
    </div>
  );
}

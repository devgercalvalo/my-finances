import { CreateAccountForm } from "@/modules/money/accounts/presentation/components/create-account-form";

export default function NewAccountPage() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">Nueva cuenta</h1>
      <CreateAccountForm />
    </div>
  );
}

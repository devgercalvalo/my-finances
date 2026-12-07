import { CreateAccountForm } from "@/modules/money/accounts/presentation/components/create-account-form";

export default function NewAccountPage() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold md:text-3xl">Nueva cuenta</h1>
      <CreateAccountForm />
    </div>
  );
}

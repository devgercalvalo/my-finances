import { CreateAssetForm } from "@/modules/wealth/assets/presentation/components/create-asset-form";

export default function NewAssetPage() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold md:text-3xl">Nuevo activo</h1>
      <CreateAssetForm />
    </div>
  );
}

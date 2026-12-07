import { CreateGoalForm } from "@/modules/planning/goals/presentation/components/create-goal-form";

export default function NewGoalPage() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold md:text-3xl">Nueva meta</h1>
      <CreateGoalForm />
    </div>
  );
}

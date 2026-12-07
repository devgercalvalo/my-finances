import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/shared/presentation/cn";
import { requireAuthenticatedUser } from "@/infrastructure/auth/current-user";
import { listGoals } from "@/modules/planning/goals";
import { GoalCard } from "@/modules/planning/goals/presentation/components/goal-card";

/**
 * /goals — Listado (docs/05-ui/goals.md, sección 3). Por defecto solo
 * muestra metas ACTIVE.
 */
export default async function GoalsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const user = await requireAuthenticatedUser();
  const goals = await listGoals(user.userId, { status: status || "ACTIVE" });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold md:text-3xl">Metas</h1>
        <Link href="/goals/new" className={cn(buttonVariants())}>
          + Meta
        </Link>
      </div>

      <form className="flex items-end gap-2" method="get">
        <div className="flex flex-col gap-1">
          <label htmlFor="status" className="text-xs text-(--color-text-secondary)">
            Estado
          </label>
          <select
            id="status"
            name="status"
            defaultValue={status || "ACTIVE"}
            className="h-10 rounded-md border border-(--color-border) bg-(--color-surface) px-3 text-sm text-(--color-text-primary)"
          >
            <option value="ACTIVE">Activas</option>
            <option value="PAUSED">Pausadas</option>
            <option value="COMPLETED">Completadas</option>
            <option value="CANCELLED">Canceladas</option>
          </select>
        </div>
      </form>

      {goals.length === 0 ? (
        <p className="text-sm text-(--color-text-secondary)">
          {status && status !== "ACTIVE" ? (
            "No tienes metas en este estado."
          ) : (
            <>
              Aún no tienes metas financieras.
              <br />
              Crea una para empezar a dar seguimiento a un objetivo, como un fondo de
              emergencia o un viaje.
            </>
          )}
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {goals.map((goal) => (
            <GoalCard key={goal.goalId} goal={goal} />
          ))}
        </div>
      )}
    </div>
  );
}

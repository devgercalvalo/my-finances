import Link from "next/link";
import { CurrencyAmount } from "@/components/data-display/currency-amount";
import type { GoalContributionItem } from "../../application/get-goal-detail";

/**
 * Aportaciones de una meta (docs/05-ui/goals.md, sección 5). Cada
 * aportación enlaza a su transacción real de respaldo (RN-GOL-005).
 */
export function ContributionsList({
  contributions,
}: {
  contributions: GoalContributionItem[];
}) {
  if (contributions.length === 0) {
    return (
      <p className="text-sm text-(--color-text-secondary)">
        Todavía no has registrado aportaciones para esta meta. Vincula una transacción
        para comenzar a ver tu avance.
      </p>
    );
  }

  return (
    <ul className="flex flex-col gap-1">
      {contributions.map((contribution) => (
        <li key={contribution.contributionId}>
          <Link
            href={`/transactions/${contribution.transactionId}`}
            className="flex items-center justify-between rounded-md px-1 py-1.5 text-sm transition-colors hover:bg-(--color-border)/20"
          >
            <span className="flex flex-col">
              <span>{contribution.transactionDescription ?? "Transacción"}</span>
              <span className="text-xs text-(--color-text-secondary)">
                {formatDate(contribution.contributionDate)}
              </span>
            </span>
            <CurrencyAmount
              amount={contribution.amount}
              currency={contribution.currencyCode}
            />
          </Link>
        </li>
      ))}
    </ul>
  );
}

function formatDate(isoDate: string): string {
  return new Date(`${isoDate}T00:00:00`).toLocaleDateString("es-MX", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

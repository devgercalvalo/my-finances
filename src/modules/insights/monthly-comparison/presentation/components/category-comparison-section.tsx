import { CurrencyAmount } from "@/components/data-display/currency-amount";
import { Card } from "@/components/ui/card";
import type { CategoryComparisonItem } from "../../application/get-monthly-comparison";
import { VariationBadge } from "./variation-badge";

/**
 * Categorías con mayor variación (docs/03-features/monthly-comparison.md,
 * secciones 7 y RN-CMP-005).
 */
export function CategoryComparisonSection({
  categories,
  currency,
}: {
  categories: CategoryComparisonItem[];
  currency: string;
}) {
  return (
    <Card>
      <h2 className="mb-3 text-sm font-medium text-(--color-text-secondary)">
        Categorías con mayor variación
      </h2>
      {categories.length === 0 ? (
        <p className="text-sm text-(--color-text-secondary)">
          Aún no tienes gastos categorizados en ninguno de los dos meses.
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {categories.map((category) => (
            <li
              key={category.categoryId}
              className="flex items-center justify-between text-sm"
            >
              <span>{category.name}</span>
              <div className="flex items-center gap-2">
                <CurrencyAmount
                  amount={category.previous}
                  currency={currency}
                  tone="neutral"
                />
                <span className="text-(--color-text-secondary)">→</span>
                <CurrencyAmount
                  amount={category.current}
                  currency={currency}
                  tone="neutral"
                />
                <VariationBadge
                  variationPercentage={category.variationPercentage}
                  positiveIsGood={false}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

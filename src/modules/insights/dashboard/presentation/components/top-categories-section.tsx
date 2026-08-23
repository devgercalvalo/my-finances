import { CurrencyAmount } from "@/components/data-display/currency-amount";
import { Card } from "@/components/ui/card";
import type { TopCategoryItem } from "../../application/get-monthly-dashboard";

/**
 * Gastos por categoría (docs/03-features/dashboard.md, sección 10;
 * docs/05-ui/dashboard.md, sección 6): barras horizontales simples con
 * las categorías de mayor consumo del mes.
 */
export function TopCategoriesSection({
  categories,
  currency,
}: {
  categories: TopCategoryItem[];
  currency: string;
}) {
  return (
    <Card>
      <h2 className="mb-3 text-sm font-medium text-(--color-text-secondary)">
        Gastos por categoría
      </h2>
      {categories.length === 0 ? (
        <p className="text-sm text-(--color-text-secondary)">
          Aún no tienes gastos categorizados este mes.
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {categories.map((category) => (
            <li key={category.categoryId} className="flex flex-col gap-1">
              <div className="flex items-center justify-between text-sm">
                <span>{category.name}</span>
                <div className="flex items-center gap-2">
                  <CurrencyAmount
                    amount={category.amount}
                    currency={currency}
                    tone="neutral"
                  />
                  <span className="text-xs text-(--color-text-secondary)">
                    {category.percentage}%
                  </span>
                </div>
              </div>
              <div className="h-1.5 w-full rounded-full bg-(--color-border)">
                <div
                  className="h-1.5 rounded-full bg-(--color-negative)"
                  style={{ width: `${Math.min(100, Math.max(0, category.percentage))}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

import { CurrencyAmount } from "@/components/data-display/currency-amount";
import { Card } from "@/components/ui/card";
import type { ReportCategoryBreakdownItem } from "../../application/get-report";

/**
 * Gastos por categoría del rango (docs/05-ui/reports.md, sección 3;
 * RN-REP-003): las subcategorías se agrupan bajo su categoría raíz y se
 * pueden expandir con `<details>` nativo, sin JavaScript de cliente —
 * mismo patrón que `DropdownMenu` (`src/components/ui/dropdown-menu.tsx`).
 */
export function ReportCategoryBreakdownSection({
  categories,
  currency,
}: {
  categories: ReportCategoryBreakdownItem[];
  currency: string;
}) {
  return (
    <Card>
      <h2 className="mb-3 text-sm font-medium text-(--color-text-secondary)">
        Gastos por categoría
      </h2>
      {categories.length === 0 ? (
        <p className="text-sm text-(--color-text-secondary)">
          No encontramos gastos categorizados en este rango.
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {categories.map((category) => (
            <li key={category.categoryId}>
              {category.subcategories.length > 0 ? (
                <details className="group">
                  <summary className="flex cursor-pointer list-none flex-col gap-1">
                    <CategoryBar category={category} currency={currency} />
                  </summary>
                  <ul className="mt-2 flex flex-col gap-2 border-l border-(--color-border) pl-4">
                    {category.subcategories.map((subcategory) => (
                      <li key={subcategory.categoryId} className="flex flex-col gap-1">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-(--color-text-secondary)">
                            {subcategory.name}
                          </span>
                          <div className="flex items-center gap-2">
                            <CurrencyAmount
                              amount={subcategory.amount}
                              currency={currency}
                              tone="neutral"
                            />
                            <span className="text-xs text-(--color-text-secondary)">
                              {subcategory.percentage}%
                            </span>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </details>
              ) : (
                <div className="flex flex-col gap-1">
                  <CategoryBar category={category} currency={currency} />
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

function CategoryBar({
  category,
  currency,
}: {
  category: ReportCategoryBreakdownItem;
  currency: string;
}) {
  return (
    <>
      <div className="flex items-center justify-between text-sm">
        <span>
          {category.name}
          {category.subcategories.length > 0 && (
            <span className="ml-1 text-xs text-(--color-text-secondary) group-open:hidden">
              (expandir)
            </span>
          )}
        </span>
        <div className="flex items-center gap-2">
          <CurrencyAmount amount={category.amount} currency={currency} tone="neutral" />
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
    </>
  );
}

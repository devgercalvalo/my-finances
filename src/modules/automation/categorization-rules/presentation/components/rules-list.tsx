import { Card } from "@/components/ui/card";
import { SubmitButton } from "@/components/ui/submit-button";
import type { RuleListItem } from "../../application/list-rules";
import { deleteRuleAction } from "../actions/delete-rule-action";

/**
 * Lista de reglas (docs/03-features/categorization-rules.md, CA-CAT-RULE-001/003).
 */
export function RulesList({ rules }: { rules: RuleListItem[] }) {
  if (rules.length === 0) {
    return (
      <p className="text-sm text-(--color-text-secondary)">
        Aún no tienes reglas de categorización.
      </p>
    );
  }

  return (
    <ul className="flex flex-col gap-2">
      {rules.map((rule) => (
        <li key={rule.ruleId}>
          <Card className="flex items-center justify-between">
            <p className="text-sm">
              Si la descripción contiene{" "}
              <span className="font-medium">&quot;{rule.matchText}&quot;</span>, asignar{" "}
              <span className="font-medium">{rule.categoryName}</span>
            </p>
            <form action={deleteRuleAction.bind(null, rule.ruleId)}>
              <SubmitButton variant="ghost" size="sm">
                Eliminar
              </SubmitButton>
            </form>
          </Card>
        </li>
      ))}
    </ul>
  );
}

"use client";

import { SubmitButton } from "@/components/ui/submit-button";
import { archiveAccountAction } from "../actions/archive-account-action";

/**
 * docs/05-ui/accounts.md, sección 6: archivar siempre requiere una
 * confirmación explícita, nunca ocurre con un solo clic accidental.
 */
export function ArchiveAccountButton({ accountId }: { accountId: string }) {
  const boundAction = archiveAccountAction.bind(null, accountId);

  return (
    <form
      action={boundAction}
      onSubmit={(event) => {
        const confirmed = window.confirm(
          "¿Archivar esta cuenta?\n\nNo podrás registrar nuevos movimientos en ella, pero conservará todo su historial.",
        );
        if (!confirmed) {
          event.preventDefault();
        }
      }}
    >
      <SubmitButton variant="destructive" size="sm">
        Archivar cuenta
      </SubmitButton>
    </form>
  );
}

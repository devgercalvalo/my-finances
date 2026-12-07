"use client";

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  setCreditCardScheduleAction,
  type SetCreditCardScheduleActionState,
} from "../actions/set-credit-card-schedule-action";
import type { CreditCardSchedule } from "../../domain/credit-card-schedule";

const initialState: SetCreditCardScheduleActionState = { error: null };

/** Día de corte y de pago de una tarjeta (docs/03-features/credit-card-reminders.md). */
export function CreditCardScheduleForm({
  accountId,
  schedule,
}: {
  accountId: string;
  schedule: CreditCardSchedule | null;
}) {
  const boundAction = setCreditCardScheduleAction.bind(null, accountId);
  const [state, formAction, isPending] = useActionState(boundAction, initialState);
  // Controlados a propósito: React 19 reinicia los campos no controlados de
  // un <form action> al terminar cada envío, y un error de validación
  // borraría lo que el usuario acababa de capturar.
  const [statementDay, setStatementDay] = useState(String(schedule?.statementDay ?? ""));
  const [paymentDueDay, setPaymentDueDay] = useState(
    String(schedule?.paymentDueDay ?? ""),
  );

  return (
    <form action={formAction} className="flex flex-col gap-3" noValidate>
      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-1">
          <label htmlFor={`statementDay-${accountId}`} className="text-sm font-medium">
            Día de corte
          </label>
          <Input
            id={`statementDay-${accountId}`}
            name="statementDay"
            type="number"
            inputMode="numeric"
            min={1}
            max={31}
            placeholder="Ej. 5"
            value={statementDay}
            onChange={(event) => setStatementDay(event.target.value)}
          />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor={`paymentDueDay-${accountId}`} className="text-sm font-medium">
            Día límite de pago
          </label>
          <Input
            id={`paymentDueDay-${accountId}`}
            name="paymentDueDay"
            type="number"
            inputMode="numeric"
            min={1}
            max={31}
            placeholder="Ej. 25"
            value={paymentDueDay}
            onChange={(event) => setPaymentDueDay(event.target.value)}
          />
        </div>
      </div>

      {state.error && (
        <p role="alert" className="text-sm text-(--color-negative)">
          {state.error}
        </p>
      )}
      {state.success && (
        <p className="text-sm text-(--color-positive)">Días guardados.</p>
      )}

      <Button
        type="submit"
        variant="secondary"
        size="sm"
        pending={isPending}
        className="self-start"
      >
        {isPending ? "Guardando…" : "Guardar"}
      </Button>
    </form>
  );
}

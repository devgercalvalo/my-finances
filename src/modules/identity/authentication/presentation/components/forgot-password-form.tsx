"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  requestPasswordRecoveryAction,
  type RequestPasswordRecoveryState,
} from "../actions/request-password-recovery-action";

const initialState: RequestPasswordRecoveryState = { message: null, error: null };

export function ForgotPasswordForm() {
  const [state, formAction, isPending] = useActionState(
    requestPasswordRecoveryAction,
    initialState,
  );

  if (state.message) {
    return (
      <div className="flex flex-col gap-4 text-center">
        <p className="text-sm text-(--color-text-primary)">{state.message}</p>
        <Link
          href="/login"
          className="text-sm text-(--color-text-secondary) hover:underline"
        >
          Volver a iniciar sesión
        </Link>
      </div>
    );
  }

  return (
    <form action={formAction} className="flex flex-col gap-4" noValidate>
      <div className="flex flex-col gap-1">
        <label htmlFor="email" className="text-sm font-medium">
          Correo electrónico
        </label>
        <Input id="email" name="email" type="email" autoComplete="email" required />
      </div>

      {state.error && (
        <p role="alert" className="text-sm text-(--color-negative)">
          {state.error}
        </p>
      )}

      <Button type="submit" disabled={isPending}>
        {isPending ? "Enviando…" : "Enviar instrucciones"}
      </Button>

      <Link
        href="/login"
        className="text-center text-sm text-(--color-text-secondary) hover:underline"
      >
        Volver a iniciar sesión
      </Link>
    </form>
  );
}

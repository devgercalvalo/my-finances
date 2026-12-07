"use client";

import { useFormStatus } from "react-dom";
import { Button, type ButtonProps } from "./button";

/**
 * Botón de envío que muestra el spinner mientras su `<form action={...}>`
 * se está procesando, sin que el formulario tenga que llevar estado propio.
 * Para acciones rápidas (cerrar sesión, archivar, pausar, eliminar…); los
 * formularios con `useActionState` usan `<Button pending={isPending}>`.
 */
export function SubmitButton(props: Omit<ButtonProps, "type" | "pending">) {
  const { pending } = useFormStatus();
  return <Button type="submit" pending={pending} {...props} />;
}

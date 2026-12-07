import * as React from "react";
import { cn } from "@/shared/presentation/cn";

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type = "text", ...props }, ref) => {
    return (
      <input
        ref={ref}
        type={type}
        // `block` + `appearance-none` + `min-w-0`: Safari de iOS dibuja los
        // campos date/month con un ancho mínimo propio que ignora `w-full`
        // y los encima con los campos vecinos; el valor interno
        // (::-webkit-date-and-time-value) además pierde su altura cuando
        // está vacío y se centra. Estas reglas lo alinean con el resto.
        // Con `appearance-none`, un date/month VACÍO en iOS no tiene ancho
        // intrínseco y se colapsa en contenedores que se ajustan al
        // contenido; por eso date/month llevan un ancho mínimo legible.
        className={cn(
          "block h-10 w-full min-w-0 appearance-none rounded-lg border border-(--color-border) bg-(--color-background)/60 px-3 py-2 text-sm text-(--color-text-primary) transition-colors placeholder:text-(--color-text-secondary)/80 focus-visible:border-(--color-text-secondary) focus-visible:bg-(--color-surface) focus-visible:ring-2 focus-visible:ring-(--color-text-primary)/15 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 [&::-webkit-date-and-time-value]:min-h-5 [&::-webkit-date-and-time-value]:text-left [&[type=date]]:min-w-36 [&[type=month]]:min-w-36",
          className,
        )}
        {...props}
      />
    );
  },
);
Input.displayName = "Input";

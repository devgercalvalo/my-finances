import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/shared/presentation/cn";
import { Spinner } from "./spinner";

export const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium transition-[color,background-color,border-color,opacity,transform] active:translate-y-px focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-text-primary)/40 focus-visible:ring-offset-2 focus-visible:ring-offset-(--color-background) disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary:
          "bg-(--color-primary) text-(--color-primary-foreground) hover:opacity-90",
        secondary:
          "bg-(--color-surface) text-(--color-text-primary) border border-(--color-border) hover:border-(--color-text-secondary)/50 hover:bg-(--color-border)/30",
        ghost: "hover:bg-(--color-border)/30 text-(--color-text-primary)",
        destructive:
          "bg-(--color-negative) text-(--color-primary-foreground) hover:opacity-90",
        // Acciones con significado financiero (design-system.md, 4.2):
        // registrar ingreso / registrar gasto. Contorno + texto en el color
        // semántico, legible en modo claro y oscuro, y distinguibles entre
        // sí y del botón primario.
        positive:
          "border border-(--color-positive) text-(--color-positive) hover:bg-(--color-positive)/10",
        negative:
          "border border-(--color-negative) text-(--color-negative) hover:bg-(--color-negative)/10",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-8 px-3 text-xs",
        lg: "h-12 px-6",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "default",
    },
  },
);

export type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonVariants> & {
    /**
     * Acción en curso: muestra un spinner, deshabilita el botón (evita
     * envíos duplicados) y lo marca `aria-busy` (design-system.md, 9.1).
     */
    pending?: boolean;
  };

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, pending = false, disabled, children, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(buttonVariants({ variant, size }), className)}
        disabled={disabled || pending}
        aria-busy={pending || undefined}
        {...props}
      >
        {pending && <Spinner />}
        {children}
      </button>
    );
  },
);
Button.displayName = "Button";

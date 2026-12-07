import { cn } from "@/shared/presentation/cn";

/**
 * Indicador de carga (docs/05-ui/design-system.md, sección 9.1). Hereda el
 * color del texto (`currentColor`), así funciona sobre cualquier variante de
 * botón y en modo claro/oscuro. Es decorativo: quien lo usa comunica el
 * estado con texto o `aria-busy`.
 */
export function Spinner({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      className={cn("size-4 shrink-0 animate-spin", className)}
    >
      <circle
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="3"
        opacity="0.25"
      />
      <path
        d="M22 12a10 10 0 0 0-10-10"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

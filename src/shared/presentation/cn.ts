import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Combina clases de Tailwind de forma segura (evita conflictos entre
 * utilidades, por ejemplo "p-2" y "p-4" aplicadas condicionalmente).
 * Convención de shadcn/ui, ver docs/02-architecture/tech-stack.md, sección 8.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

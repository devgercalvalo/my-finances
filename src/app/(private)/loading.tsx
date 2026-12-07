import { Spinner } from "@/components/ui/spinner";

/**
 * Estado de carga de las pantallas privadas (docs/05-ui/design-system.md,
 * sección 9.1): se muestra en el área de contenido mientras el servidor
 * resuelve la página (al navegar o al aplicar filtros), en lugar de dejar
 * la pantalla anterior sin señal o mostrar datos parciales. La barra
 * superior y el menú permanecen visibles.
 */
export default function PrivateLoading() {
  return (
    <div
      role="status"
      className="flex items-center justify-center gap-3 py-16 text-sm text-(--color-text-secondary)"
    >
      <Spinner className="size-6" />
      Cargando…
    </div>
  );
}

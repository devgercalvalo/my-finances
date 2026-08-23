import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

/**
 * Buscador sobre transacciones existentes para el selector de aportación
 * (docs/05-ui/goals.md, sección 6: "reutiliza el buscador de
 * docs/05-ui/transactions.md"). Navegación por GET, sin JavaScript en el
 * cliente — el resultado ya llega filtrado desde el servidor.
 */
export function TransactionSearchForm({ defaultValue }: { defaultValue?: string }) {
  return (
    <form className="flex items-end gap-2" method="get">
      <div className="flex flex-1 flex-col gap-1">
        <label htmlFor="txSearch" className="text-xs text-(--color-text-secondary)">
          Buscar transacción
        </label>
        <Input
          id="txSearch"
          name="txSearch"
          defaultValue={defaultValue ?? ""}
          placeholder="Descripción"
        />
      </div>
      <Button type="submit" variant="secondary" size="sm">
        Buscar
      </Button>
    </form>
  );
}

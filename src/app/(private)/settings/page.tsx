import Link from "next/link";

/**
 * Placeholder de /settings (docs/05-ui/settings.md).
 * TODO(Settings): conectar a GET/PATCH /api/v1/settings/profile
 * (docs/04-api/settings.md) tras implementar el perfil financiero editable.
 */
export default function SettingsPage() {
  return (
    <div>
      <h1 className="mb-2 text-2xl font-semibold md:text-3xl">Configuración</h1>
      <p className="mb-4 text-sm text-(--color-text-secondary)">
        Tu perfil financiero (moneda base, zona horaria, idioma) se podrá editar aquí.
      </p>
      <Link href="/settings/categories" className="text-sm underline">
        Administrar categorías →
      </Link>
      <br />
      <Link href="/settings/rules" className="text-sm underline">
        Reglas de categorización automática →
      </Link>
      <br />
      <Link href="/settings/credit-cards" className="text-sm underline">
        Tarjetas de crédito: corte, pago y notificaciones →
      </Link>
    </div>
  );
}

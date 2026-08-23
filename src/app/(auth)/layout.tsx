/**
 * Layout de las rutas públicas de autenticación (docs/05-ui/login.md).
 * Centra el contenido; sin navegación principal.
 */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-full flex-1 items-center justify-center p-6">
      <div className="w-full max-w-sm">{children}</div>
    </div>
  );
}

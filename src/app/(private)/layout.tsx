import { getAuthenticatedUser } from "@/infrastructure/auth/current-user";
import { signOutAction } from "@/modules/identity/authentication/presentation/actions/sign-out-action";
import { SubmitButton } from "@/components/ui/submit-button";
import {
  BackButton,
  MobileBrand,
  MobileNav,
  SidebarNav,
} from "@/components/navigation/app-navigation";

/**
 * Layout de las rutas privadas (docs/05-ui/navigation.md, secciones 3-4 y 9).
 *
 * La protección de sesión (RN-AUTH-004) vive en `proxy.ts`, que ya
 * redirige a /login antes de que este layout se renderice. Aquí solo se
 * consulta la identidad para mostrarla en la barra superior.
 */
export default async function PrivateLayout({ children }: { children: React.ReactNode }) {
  const user = await getAuthenticatedUser();

  return (
    <div className="flex min-h-full flex-1 flex-col">
      <header className="relative flex items-center justify-between gap-3 border-b border-(--color-border) px-4 py-3 md:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <MobileNav />
          <BackButton />
          <MobileBrand />
          <span className="hidden truncate text-sm text-(--color-text-secondary) md:inline">
            {user?.email}
          </span>
        </div>
        <form action={signOutAction} className="shrink-0">
          <SubmitButton variant="ghost" size="sm">
            Cerrar sesión
          </SubmitButton>
        </form>
      </header>

      <div className="flex flex-1">
        <SidebarNav />
        <main className="min-w-0 flex-1 p-4 md:p-8">
          <div className="mx-auto w-full max-w-5xl">{children}</div>
        </main>
      </div>
    </div>
  );
}

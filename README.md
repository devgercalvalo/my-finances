# Mis Finanzas

Aplicación web de finanzas personales. Ayuda a entender, en menos de un minuto, cómo están tus finanzas este mes y qué puedes mejorar.

¿Buscas cómo **usar** la aplicación (qué hace cada pantalla, cómo registrar un movimiento, etc.)? Ve al [**Manual de Usuario**](./MANUAL-DE-USUARIO.md). Este README es la puesta en marcha técnica del proyecto.

La documentación completa del producto, dominio, arquitectura y features vive en [`docs/`](./docs) y es la fuente de verdad del proyecto. Antes de modificar código, revisa `docs/00-product/` a `docs/06-ideas/`.

## Stack

Next.js (App Router) · TypeScript · Tailwind CSS · shadcn/ui · Drizzle ORM · PostgreSQL (Supabase) · Supabase Auth · Zod.

Ver `docs/02-architecture/tech-stack.md` para el detalle y las decisiones registradas.

## Requisitos

- Node.js **≥ 22.13**.
- pnpm (administrador de paquetes oficial del proyecto, TS-005 en `docs/02-architecture/tech-stack.md` sección 22).
- Docker Desktop (u otro runtime compatible) — para correr Supabase localmente.
- [Supabase CLI](https://supabase.com/docs/guides/local-development/cli/getting-started) instalada globalmente (`brew install supabase/tap/supabase` o equivalente).

## Empezar

### 1. Levantar Supabase localmente (Docker)

Este proyecto usa el stack local de Supabase (Postgres + Auth + Storage + Studio) en vez de un proyecto hospedado, mientras se desarrolla.

```bash
pnpm supabase:start
```

La primera vez descarga las imágenes de Docker; puede tardar varios minutos. Al terminar, imprime `DB_URL`, `API_URL`, `ANON_KEY` y `SERVICE_ROLE_KEY` — cópialos a `.env.local` (ver más abajo). Si ya tienes otro proyecto Supabase local corriendo (por ejemplo, otro repo tuyo), `supabase/config.toml` de **Mis Finanzas** usa el rango de puertos `55321-55329` para no chocar con los puertos por defecto (`54321-54327`) de otros proyectos.

URLs útiles una vez arriba:

| Servicio                            | URL                                                       |
| ----------------------------------- | --------------------------------------------------------- |
| API (Kong)                          | http://127.0.0.1:55321                                    |
| Studio (UI)                         | http://127.0.0.1:55323                                    |
| Postgres                            | `postgresql://postgres:postgres@127.0.0.1:55322/postgres` |
| Mailpit (correos de prueba de Auth) | http://127.0.0.1:55324                                    |

```bash
pnpm supabase:status   # reimprime las URLs y claves
pnpm supabase:stop     # apaga los contenedores
```

### 2. Configurar variables de entorno

```bash
cp .env.example .env.local
```

Completa `DATABASE_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` y `SUPABASE_SERVICE_ROLE_KEY` con los valores que imprimió `pnpm supabase:start` (o `pnpm supabase:status`).

### 3. Instalar dependencias y aplicar el esquema

```bash
pnpm install
pnpm db:migrate   # aplica drizzle/migrations/ contra la base local
pnpm dev
```

Nota: `pnpm install` puede pedir aprobar scripts de instalación de algunas dependencias (`esbuild`, `unrs-resolver`). Ya están aprobados en `pnpm-workspace.yaml`; si `pnpm` los vuelve a bloquear en tu máquina, ejecuta `pnpm approve-builds`.

### Migrar a un proyecto Supabase hospedado

Cuando el proyecto esté listo para un entorno real, reemplaza los valores de `.env.local` (o de las variables de entorno de Vercel) por los de tu proyecto de Supabase en la nube, y corre `pnpm db:migrate` apuntando a esa base. El esquema (`drizzle/migrations/`) es el mismo en ambos casos.

## Scripts

| Script                    | Descripción                                             |
| ------------------------- | ------------------------------------------------------- |
| `dev`                     | Servidor de desarrollo.                                 |
| `build`                   | Build de producción.                                    |
| `lint`                    | ESLint.                                                 |
| `type-check`              | Verificación de tipos sin emitir archivos.              |
| `format` / `format:check` | Prettier.                                               |
| `test` / `test:watch`     | Vitest.                                                 |
| `db:generate`             | Genera migraciones de Drizzle a partir del esquema.     |
| `db:migrate`              | Aplica migraciones pendientes.                          |
| `db:push`                 | Sincroniza el esquema directamente (uso en desarrollo). |
| `db:studio`               | Abre Drizzle Studio.                                    |
| `supabase:start`          | Levanta el stack local de Supabase (Docker).            |
| `supabase:stop`           | Apaga el stack local de Supabase.                       |
| `supabase:status`         | Reimprime URLs y claves del stack local.                |

## Estructura

Monolito modular organizado por Bounded Contexts (Identity, Money, Planning, Wealth, Insights, Automation). Ver `docs/02-architecture/folder-structure.md` para el detalle completo de capas (`domain/application/infrastructure/presentation`) y las reglas de dependencia entre módulos.

No hay pantalla de registro público — crea tu primer usuario vía Supabase Studio (http://127.0.0.1:55323 → Authentication → Add user) o con la API admin, e inicia sesión en http://localhost:3000/login.

## Funcionalidades implementadas

Fases 1, 2 y 4 del roadmap (`docs/00-product/roadmap.md`) completas (Fase 2 incluye Flujo de efectivo, ubicado en Money — ver tabla), Fase 3 completa dentro de lo que sus propios docs aprobados permiten, y Fase 5 con dos piezas (Reports, Comparativo mensual, Tendencias, Salud financiera, Alertas, Flujo de efectivo, Importación CSV y Reglas de categorización se documentaron y construyeron en este mismo desarrollo; ver [`CHANGELOG.md`](./CHANGELOG.md) para el detalle de qué doc es original del producto y cuál fue redactada por el agente):

| Módulo                   | Bounded Context | Rutas                                           | Qué hace                                                                                                                                   |
| ------------------------ | --------------- | ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Authentication           | Identity        | `/login`, `/forgot-password`, `/reset-password` | Login, logout, recuperación de contraseña, protección de rutas privadas (`src/proxy.ts`).                                                  |
| Accounts                 | Money           | `/accounts`                                     | Cuentas (incluyendo tarjetas de crédito como `account_type=CREDIT_CARD`, ADR-001); saldo siempre derivado, nunca almacenado.               |
| Flujo de efectivo        | Money           | `/accounts/[accountId]/cash-flow`               | Estado de cuenta tipo chequera: saldo corriente movimiento por movimiento de una cuenta.                                                   |
| Categories               | Money           | `/settings/categories`                          | Árbol de 2 niveles, crear/editar/desactivar, reordenar con flechas.                                                                        |
| Transactions + Movements | Money           | `/transactions`                                 | El motor del sistema (ADR-002): ingresos, gastos, transferencias, pagos de tarjeta, ajustes y reversas — todo atómico.                     |
| Dashboard                | Insights        | `/dashboard`                                    | Resumen del mes, estado financiero, cuentas, gastos por categoría, presupuestos, metas y últimos movimientos en una sola pantalla.         |
| Reports                  | Insights        | `/reports`                                      | Igual que el Dashboard pero para cualquier rango de fechas: resumen, gastos por categoría (subcategorías expandibles) y exportación a CSV. |
| Comparativo mensual      | Insights        | `/monthly-comparison`                           | Ingresos/gastos/ahorro y categorías del mes vs. el mes anterior, con variación porcentual ("sin dato" cuando no hay base de comparación).  |
| Tendencias               | Insights        | `/trends`                                       | Ingresos/gastos/ahorro de 6/12/24 meses consecutivos, en barras y tabla.                                                                   |
| Salud financiera         | Insights        | `/financial-health`                             | Fondo de emergencia y endeudamiento (en meses), con clasificación cualitativa.                                                             |
| Alertas                  | Insights        | `/alerts`                                       | Presupuestos cerca de su límite/excedidos y señales de riesgo en salud financiera, en un solo lugar.                                       |
| Importación CSV          | Automation      | `/transactions/import`                          | Importa transacciones desde un CSV con el mismo formato que exporta Reportes.                                                              |
| Reglas de categorización | Automation      | `/settings/rules`                               | "Si la descripción contiene X, asigna la categoría Y" — se aplican al importar CSV.                                                        |
| Budgets                  | Planning        | `/budgets`                                      | Presupuestos mensuales por categoría con consumo calculado en tiempo real.                                                                 |
| Goals                    | Planning        | `/goals`                                        | Metas financieras con aportaciones vinculadas a transacciones reales (nunca montos sueltos).                                               |
| Assets                   | Wealth          | `/wealth/assets`                                | Activos con historial de valuaciones (el valor vigente es siempre la más reciente).                                                        |
| Liabilities              | Wealth          | `/wealth/liabilities`                           | Pasivos (hipotecas, préstamos) con historial de saldo; las tarjetas de crédito nunca se duplican aquí.                                     |
| Net Worth                | Wealth          | `/wealth`                                       | Patrimonio neto consolidado (Money + Assets + Liabilities) — el mismo cálculo que consume el Dashboard.                                    |

Cada módulo tiene pruebas de integración reales contra Postgres/Supabase local (ver `pnpm test`) y fue verificado con Playwright de punta a punta durante su desarrollo. El detalle completo de cada incremento, las decisiones tomadas y los pendientes conocidos viven en [`CHANGELOG.md`](./CHANGELOG.md).

Pendiente: el resto de la Fase 5 (OCR, integraciones — probablemente requieran decisiones de proveedor/costo del usuario, pausadas explícitamente por el usuario), toda la Fase 6 (Intelligence — depende de integrar un proveedor de IA, misma pausa) y Simuladores/Escenarios financieros de Fase 3 (explícitamente fuera del MVP en `docs/03-features/goals.md`, no se contradice esa decisión ya aprobada).

> Nota para quien retome este proyecto: Next.js 16 deprecó `middleware.ts` en favor de `src/proxy.ts` (misma función). Si necesitas tocar la lógica de protección de rutas, está ahí. Más gotchas del proyecto en [`AGENTS.md`](./AGENTS.md).

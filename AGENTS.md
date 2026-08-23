<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

---

# Mis Finanzas — instrucciones para agentes

`docs/` es la fuente de verdad de este proyecto. Antes de implementar cualquier funcionalidad:

1. Lee `docs/00-product/`, `docs/01-domain/` y los ADRs de `docs/02-architecture/decisions/` relacionados.
2. Identifica el Bounded Context responsable (Identity, Money, Planning, Wealth, Insights, Automation — `docs/01-domain/bounded-contexts.md`).
3. Respeta la estructura de `docs/02-architecture/folder-structure.md` (organización por módulo, no por capa técnica global).
4. No inventes reglas de negocio: si falta una decisión, señálala y espera confirmación antes de asumir una regla nueva como definitiva.

## Reglas de dominio no negociables

- Una `Transaction` (evento financiero) es distinta de un `Movement` (efecto firmado sobre una cuenta) — ADR-002. Los movimientos nunca existen fuera de una transacción.
- El saldo de una cuenta **nunca** se almacena; siempre se calcula como `SUM(movimientos confirmados)`.
- Una tarjeta de crédito es una `Account` con `account_type = CREDIT_CARD` — ADR-001. Nunca crear una tabla o entidad `credit_cards` independiente.
- Los montos monetarios usan `NUMERIC(19,4)` en base de datos y el Value Object `Money` (`src/shared/money/money.ts`) en código — nunca `number` de JavaScript para aritmética financiera crítica.
- Toda operación financiera obtiene el usuario desde la sesión autenticada del servidor (`src/infrastructure/auth/current-user.ts`); nunca desde un `userId` enviado por el cliente.

## Gotcha específico de este proyecto: `middleware.ts` no existe

Next.js 16 deprecó el archivo `middleware.ts` en favor de `proxy.ts` (misma función, exportada como `proxy` en vez de `middleware`). Como el proyecto usa `src/app`, el archivo debe vivir en **`src/proxy.ts`** — en la raíz del repo, Next.js lo ignora silenciosamente (sin error, simplemente nunca se ejecuta). La protección de rutas privadas (RN-AUTH-004) vive ahí.

## Gotcha: limpiar pruebas de integración que crean usuarios reales

`financial_accounts.user_id` (y el resto de tablas financieras, incluyendo `budgets`, `financial_goals`, `assets` y `liabilities`) usa `ON DELETE RESTRICT` hacia `auth.users` **a propósito** (docs/02-architecture/database.md, sección 40). Si una prueba crea un usuario de Supabase Auth de prueba y también le crea registros financieros (cuentas, transacciones, categorías, presupuestos, etc.), `admin.auth.admin.deleteUser(id)` en el `afterAll` fallará con "Database error deleting user" a menos que primero borres esos registros. Ver el patrón en `src/modules/money/accounts/tests/accounts.integration.test.ts`.

**Comprueba siempre el `error` que devuelve `deleteUser()`** (`const { error } = await admin.auth.admin.deleteUser(id); if (error) throw error;`) — no lo dejes pasar en silencio. Todas las suites de integración lo ignoraban hasta que se detectó que 8 usuarios de prueba habían quedado huérfanos en la base local sin que ningún test fallara. Además, si limpias transacciones manualmente, borra primero las de tipo `REVERSAL` (`WHERE reversed_transaction_id IS NOT NULL`) y después el resto — un `UPDATE` que intente poner `reversed_transaction_id = NULL` sobre una fila `REVERSAL` viola `chk_financial_transactions_reversal_reference`.

## Gotcha: `formData.get()` de un campo condicionalmente ausente devuelve `null`, no `undefined`

Si un `<input>` solo se renderiza bajo cierta condición (por ejemplo, `parentCategoryId` únicamente al crear una subcategoría), `formData.get(name)` devuelve `null` cuando el campo no existe en el DOM — **no** `undefined`. Un esquema Zod con `.optional()` rechaza `null` (solo acepta `undefined`), así que el submit falla con "Invalid input" sin razón aparente. Normaliza con `formData.get(name) ?? ""` antes de validar (ver `create-category-action.ts`), o usa `.nullish()` en el esquema. Los campos siempre presentes en el DOM (aunque vacíos) no tienen este problema porque `formData.get()` devuelve `""`, no `null`.

## Gotcha: `text-[--color-x]`/`bg-[--color-x]` (corchetes) no generan ninguna regla en Tailwind v4 — usa `text-(--color-x)`/`bg-(--color-x)` (paréntesis)

Tailwind CSS v4 (este proyecto usa `^4`, confirmado 4.3.3) cambió la sintaxis para referenciar una custom property de CSS como valor arbitrario de una utilidad: la forma correcta es `bg-(--color-primary)` (paréntesis — Tailwind la envuelve en `var()` automáticamente), **no** `bg-[--color-primary]` (corchetes, sintaxis de v3). Con corchetes, Tailwind sí reconoce la clase y la emite en el CSS generado, pero **con el cuerpo de la regla vacío** (`.bg-\[--color-primary\] { }`) — sin error, sin warning, sin fallar el build ni el lint. El elemento queda con `background-color`/`color`/`border-color` en su valor inicial (transparente/`currentColor`), así que la UI se ve plana pero funcional: nada indica visualmente que el color "debería" estar ahí a menos que se compare contra el diseño esperado.

Esto pasó desapercibido durante _todo_ el desarrollo del proyecto (Fases 1-4 completas más los primeros incrementos de Fase 2) porque cada pantalla, revisada individualmente con Playwright, se veía como un diseño monocromático razonable — nunca como "le falta color". Se detectó hasta construir la gráfica de barras de Tendencias (`docs/03-features/trends.md`), donde las barras no se veían en absoluto (altura correcta, pero `background-color: rgba(0,0,0,0)` — confirmado inspeccionando `getComputedStyle` y `document.styleSheets` directamente, no solo la captura de pantalla). Afectaba las ~387 ocurrencias de `[--color-*]` en 79 archivos de `src/`, es decir, prácticamente todo color semántico de la aplicación (montos en rojo/verde, fondos de tarjetas, bordes, botones). Corregido con un reemplazo mecánico `[--color-X]` → `(--color-X)` en todo `src/` (`docs/` no usa Tailwind). Verificado visualmente con Playwright tras el fix: Dashboard, Reportes y Tendencias ahora sí muestran los colores semánticos documentados en `docs/05-ui/design-system.md`.

**Si escribes una clase de Tailwind que referencia una variable CSS del proyecto (`--color-*`), usa siempre paréntesis** (`text-(--color-negative)`, `hover:bg-(--color-border)/20`, etc.), nunca corchetes.

## Estado del proyecto

Scaffold completo (Next.js, Tailwind, Drizzle, esquema de Identity y Money) usando `pnpm` (Node ≥22.13, según TS-005), con Supabase local vía Docker (`supabase/config.toml`).

Módulos implementados y verificados de punta a punta (login/CRUD real + Playwright):

- **Authentication** (`src/modules/identity/authentication/`): login, logout, recuperación/restablecimiento de contraseña, inicialización idempotente del perfil financiero, protección de rutas privadas vía `src/proxy.ts`. Sin pantalla de registro (sign-up) — no está en `docs/03-features/authentication.md` para este MVP de uso personal.
- **Accounts** (`src/modules/money/accounts/`): crear, listar (saldo derivado), editar, archivar. Saldo siempre en $0.00 hasta que exista el módulo Transactions/Movements.
- **Categories** (`src/modules/money/categories/`): árbol de 2 niveles (raíz + subcategoría), crear, editar, desactivar/reactivar, reordenar con flechas subir/bajar dentro del mismo nivel (`MoveCategoryButtons`/`moveCategoryAction`, alternativa a arrastrar prevista en docs/05-ui/categories.md sección 5 — el arrastre en sí sigue sin implementarse). Pantallas bajo `/settings/categories`.
- **Transactions + Movements** (`src/modules/money/transactions/`): el motor del contexto Money (ADR-002). Cinco formularios especializados por intención (`/transactions/new/{income,expense,transfer,credit-card-payment,adjustment}`), historial con filtros (`/transactions`) y detalle con reversa (`/transactions/[transactionId]`). Cada registro crea una `Transaction` + sus `Movement`(s) de forma atómica en una sola transacción PostgreSQL (`db.transaction`); una reversa nunca edita, solo crea una nueva `Transaction` tipo `REVERSAL` con movimientos opuestos y marca la original como `REVERSED`. Los saldos ya son reales: Accounts ahora refleja el histórico real de movimientos confirmados.
- **Budgets** (`src/modules/planning/budgets/`, primer módulo del Bounded Context **Planning**): presupuestos mensuales asociados a una o varias categorías `EXPENSE`. El consumo nunca se almacena: se calcula en tiempo real vía `getExpenseTotalsByCategory` (contrato público de Money, no acceso directo a sus tablas — RN-BUD/docs/03-features/budgets.md, sección 16). Pantallas bajo `/budgets`. Editar, desactivar y duplicar para otro mes ya funcionan. Crear/editar/duplicar rechaza compartir categoría con otro presupuesto `ACTIVE` del mismo periodo (`DuplicateBudgetCategoryError` — decisión de producto, no una regla documentada en `docs/`, ver CHANGELOG.md).
- **Goals** (`src/modules/planning/goals/`, segundo módulo de **Planning**): metas financieras con aportaciones vinculadas a transacciones reales confirmadas (RN-GOL-005) — nunca montos "sueltos". El acumulado nunca se almacena: se deriva de `goal_contributions`. Como Budgets, Goals solo lee Transactions vía contratos públicos de Money (`getTransactionDetail`), nunca uniendo directamente sus tablas. Pantallas bajo `/goals`. Pausar/reactivar/completar/cancelar ya funcionan.
- **Assets** (`src/modules/wealth/assets/`, primer módulo del Bounded Context **Wealth**): activos (inmuebles, vehículos, inversiones, etc.) con historial de valuaciones. El valor vigente nunca se guarda: siempre es la valuación más reciente por fecha, vía `DISTINCT ON`. Pantallas bajo `/wealth/assets`.
- **Liabilities** (`src/modules/wealth/liabilities/`, segundo módulo de **Wealth**): pasivos (hipotecas, préstamos) con historial de saldo, siempre actualizado manualmente durante el MVP. Las tarjetas de crédito **nunca** viven aquí (RN-LIA-006) — su deuda sigue siendo exclusivamente de Money. Pantallas bajo `/wealth/liabilities`.
- **Net Worth** (`src/modules/wealth/net-worth/`): `getNetWorth`, el cálculo canónico de patrimonio neto (Money + Assets + Liabilities, sin duplicar tarjetas ni cuentas líquidas). Vista consolidada en `/wealth`. El Dashboard ya consume este cálculo real (ya no el proxy simplificado de antes).
- **Dashboard** (`src/modules/insights/dashboard/`, Bounded Context **Insights**): pantalla principal `/dashboard`. Modelo de lectura puro (nunca escribe) que combina agregaciones SQL propias (resumen del mes, gastos por categoría) con `listAccounts`/`listTransactions` de Money, `listBudgets`/`listGoals` de Planning y `getNetWorth` de Wealth. Sin Recomendaciones todavía (Insights/recommendations no existe).
- **Reports** (`src/modules/insights/reports/`, segundo módulo de **Insights**, Fase 2 del roadmap): `/reports` permite consultar cualquier rango de fechas (no solo el mes actual) con resumen de ingresos/gastos/ahorro, desglose de gastos por categoría con subcategorías agrupadas bajo su raíz (RN-REP-003) y exportación a CSV (`GET /api/reports/transactions.csv`, único Route Handler del proyecto además de health/auth-callback, porque necesita `Content-Disposition: attachment`). Solo transacciones `CONFIRMED` participan y transferencias/pagos de tarjeta nunca cuentan como ingreso/gasto (mismas reglas que Dashboard). Ubicado en Insights y no en Money porque su propia doc (`docs/03-features/reports.md`) define a Reports como "vista de consulta, no propietaria de datos" — el mismo criterio que ya usa Insights, ver CHANGELOG.md.
- **Comparativo mensual** (`src/modules/insights/monthly-comparison/`, tercer módulo de **Insights**, Fase 2 del roadmap): `/monthly-comparison` compara el mes seleccionado contra el mes calendario anterior (ingresos/gastos/ahorro y categorías de mayor consumo, con delta y variación porcentual). RN-CMP-004: sin base de comparación válida (mes anterior en $0), la variación se reporta como "sin dato", nunca un porcentaje inventado. **Su feature doc (`docs/03-features/monthly-comparison.md`) fue redactada por el agente**, no heredada del equipo de producto original — es la primera funcionalidad de este proyecto sin documentación previa; señalado explícitamente en el propio documento y en CHANGELOG.md.
- **Tendencias** (`src/modules/insights/trends/`, cuarto módulo de **Insights**, Fase 2 del roadmap): `/trends` muestra ingresos/gastos/ahorro de 6/12/24 meses calendario consecutivos en barras (CSS puro, sin librería de gráficas) y tabla. Igual que el Comparativo mensual, su feature doc (`docs/03-features/trends.md`) fue redactada por el agente bajo la misma delegación.
- **Salud financiera** (`src/modules/insights/financial-health/`, quinto módulo de **Insights**, Fase 2 del roadmap): `/financial-health` muestra Fondo de emergencia y Endeudamiento (en meses, con clasificación cualitativa). Su feature doc (`docs/03-features/financial-health.md`) fue redactada por el agente. `getIncomeExpenseTotals` (Money/Transactions) es un contrato público nuevo para que este módulo no reimplemente la agregación de ingreso/gasto.
- **Alertas** (`src/modules/insights/alerts/`, sexto módulo de **Insights**, última pieza de la Fase 2 del roadmap): `/alerts` combina, en una vista de solo lectura, presupuestos cerca de su límite/excedidos (`listBudgets`) y fondo de emergencia bajo/endeudamiento alto (`getFinancialHealth`) — no introduce una entidad nueva ni notificaciones fuera de la app (decisión de alcance explícita, ver `docs/03-features/alerts.md` sección 3 y CHANGELOG.md). Con Alertas, la Fase 2 del roadmap queda completa.

`src/shared/dates/month-period.ts` centraliza las utilidades de periodo mensual (`YYYY-MM`) — usarlas en vez de reimplementar el cálculo de rango de fechas si un módulo nuevo también trabaja por mes calendario.

`src/components/ui/dropdown-menu.tsx` (`DropdownMenu`/`DropdownMenuItem`): menú desplegable genérico basado en `<details>`/`<summary>` nativo, sin JavaScript de cliente ni dependencias nuevas — úsalo para agrupar acciones poco frecuentes (como el menú "⋯" de Movimientos) antes de considerar una librería de UI adicional.

Siguiente incremento: a definir con el usuario (ver `CHANGELOG.md`, sección Pending) — Fases 1-4 del roadmap están completas en sus módulos con documentación propia, y la Fase 2 completa (Reports, Comparativo mensual, Tendencias, Salud financiera, Alertas). Queda "Flujo de efectivo" (el roadmap lo lista en Fase 2, pero `folder-structure.md` sección 16 lo asigna a Money, no a Insights — confirmar con el usuario antes de asumir su ubicación) y las Fases 5-6 (Automation, Intelligence): ninguna tiene documentación de feature todavía, así que construirlas antes requeriría escribir esa documentación (ver la regla no negociable de no inventar reglas de negocio, sección superior).

El usuario delegó explícitamente en el agente las decisiones abiertas que quedaban de incrementos anteriores (ver "Decisiones confirmadas" en CHANGELOG.md) para poder entregar el proyecto funcionando; el primer commit del repositorio ya existe en `main` con todo lo descrito arriba.

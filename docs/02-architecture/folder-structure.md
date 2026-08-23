# Mis Finanzas

# Architecture Document

## Folder Structure

**Archivo:** `docs/02-architecture/folder-structure.md`
**Versión:** 1.0
**Estado:** Aprobado
**Última actualización:** 10 de julio de 2026

---

# 1. Objetivo

Este documento define la estructura inicial del repositorio de **Mis Finanzas** y las reglas que deberán respetarse al organizar el código.

La estructura busca:

- Implementar los Bounded Contexts definidos en el dominio.
- Mantener separadas las capas de presentación, aplicación, dominio e infraestructura.
- Evitar que las convenciones de Next.js mezclen la lógica financiera con la interfaz.
- Facilitar el trabajo con Codex y otras herramientas de inteligencia artificial.
- Mantener un monolito modular.
- Permitir que cada módulo evolucione de forma independiente.
- Favorecer las pruebas automatizadas.
- Reducir el acoplamiento entre funcionalidades.
- Conservar una estructura comprensible para un único desarrollador.
- Preparar el proyecto para crecer sin adoptar microservicios prematuramente.

---

# 2. Principio arquitectónico

La estructura del proyecto deberá expresar el dominio.

El código no se organizará principalmente por tecnología.

No se utilizará una estructura global como:

```text
src/
├── controllers/
├── services/
├── repositories/
├── models/
└── utils/
```

Esa estructura agrupa elementos técnicamente similares, pero dispersa cada funcionalidad en múltiples carpetas.

Mis Finanzas utilizará una organización principal por **módulos de negocio**.

```text
src/
└── modules/
    ├── identity/
    ├── money/
    ├── planning/
    ├── wealth/
    ├── insights/
    └── automation/
```

Dentro de cada módulo podrán existir capas técnicas.

---

# 3. Enfoque arquitectónico

La aplicación será un:

> **Monolito modular full-stack basado en Bounded Contexts.**

Esto significa que:

- Existirá una sola aplicación Next.js.
- Existirá un solo repositorio.
- Existirá inicialmente una sola base de datos PostgreSQL.
- El despliegue se realizará como una sola unidad en Vercel.
- Cada contexto mantendrá límites internos claros.
- Los módulos no compartirán libremente repositorios, entidades o tablas.
- La separación lógica tendrá prioridad sobre la separación física.
- No se crearán microservicios mientras no exista una necesidad demostrable.

---

# 4. Estructura general del repositorio

```text
mis-finanzas/
├── .github/
│   ├── ISSUE_TEMPLATE/
│   ├── workflows/
│   └── PULL_REQUEST_TEMPLATE.md
│
├── .ai/
│   ├── PROJECT_CONTEXT.md
│   ├── CURRENT_STATE.md
│   └── roles/
│
├── docs/
│   ├── 00-product/
│   ├── 01-domain/
│   ├── 02-architecture/
│   ├── 03-features/
│   ├── 04-api/
│   ├── 05-ui/
│   └── 06-ideas/
│
├── public/
│
├── src/
│   ├── app/
│   ├── components/
│   ├── modules/
│   ├── shared/
│   ├── infrastructure/
│   └── test/
│
├── drizzle/
│   ├── migrations/
│   └── meta/
│
├── tests/
│   └── e2e/
│
├── .env.example
├── .gitignore
├── AGENTS.md
├── CHANGELOG.md
├── components.json
├── drizzle.config.ts
├── eslint.config.mjs
├── next.config.ts
├── package.json
├── playwright.config.ts
├── pnpm-lock.yaml
├── postcss.config.mjs
├── prettier.config.mjs
├── README.md
├── tsconfig.json
└── vitest.config.ts
```

---

# 5. Estructura principal de `src`

```text
src/
├── app/
├── components/
├── modules/
├── shared/
├── infrastructure/
└── test/
```

Cada carpeta tiene una responsabilidad distinta.

---

# 6. Carpeta `src/app`

## Propósito

Contener las rutas, layouts y puntos de entrada requeridos por el App Router de Next.js.

Esta carpeta representa principalmente la capa de presentación web.

```text
src/app/
├── (auth)/
│   ├── login/
│   │   └── page.tsx
│   ├── forgot-password/
│   │   └── page.tsx
│   └── layout.tsx
│
├── (private)/
│   ├── dashboard/
│   │   ├── page.tsx
│   │   └── loading.tsx
│   ├── accounts/
│   │   ├── page.tsx
│   │   ├── new/
│   │   │   └── page.tsx
│   │   └── [accountId]/
│   │       └── page.tsx
│   ├── transactions/
│   ├── budgets/
│   ├── goals/
│   ├── wealth/
│   └── layout.tsx
│
├── api/
│   ├── health/
│   │   └── route.ts
│   └── v1/
│       └── ...
│
├── error.tsx
├── global-error.tsx
├── globals.css
├── layout.tsx
├── loading.tsx
├── not-found.tsx
└── page.tsx
```

## Reglas

- Las páginas deberán ser delgadas.
- Una página podrá obtener información mediante consultas de aplicación.
- Las páginas no deberán consultar tablas directamente.
- Los layouts no deberán contener reglas financieras.
- Los Route Handlers deberán delegar la lógica a casos de uso.
- Las Server Actions no deberán implementar reglas del dominio.
- Los archivos de `app` podrán importar contratos públicos de los módulos.
- Los módulos no podrán importar archivos desde `app`.
- Los grupos de rutas no representan Bounded Contexts.
- La estructura de URL podrá cambiar sin alterar la arquitectura interna.

---

# 7. Route Groups

Los Route Groups se utilizarán para separar experiencias de navegación sin afectar las URLs.

## `(auth)`

Contendrá páginas públicas relacionadas con autenticación.

Ejemplos:

- Inicio de sesión.
- Recuperación de contraseña.
- Confirmación de correo.

## `(private)`

Contendrá las páginas que requieren una sesión autenticada.

Ejemplos:

- Dashboard.
- Cuentas.
- Transacciones.
- Presupuestos.
- Metas.
- Patrimonio.

## Posibles grupos futuros

```text
(marketing)
(onboarding)
(settings)
```

Solo se crearán cuando exista una necesidad real.

---

# 8. Carpeta `src/modules`

## Propósito

Contener los módulos funcionales que implementan los Bounded Contexts.

```text
src/modules/
├── identity/
├── money/
├── planning/
├── wealth/
├── insights/
└── automation/
```

Cada módulo será propietario de:

- Sus modelos del dominio.
- Sus reglas de negocio.
- Sus casos de uso.
- Sus contratos.
- Sus repositorios abstractos.
- Sus adaptadores de persistencia.
- Sus esquemas de validación.
- Sus componentes especializados, cuando corresponda.
- Sus pruebas.

---

# 9. Estructura interna de un módulo

La estructura de referencia será:

```text
src/modules/money/
├── accounts/
├── transactions/
├── categories/
├── shared/
└── index.ts
```

Cada capacidad podrá organizarse de la siguiente forma:

```text
src/modules/money/accounts/
├── domain/
│   ├── entities/
│   ├── value-objects/
│   ├── events/
│   ├── errors/
│   ├── services/
│   └── repositories/
│
├── application/
│   ├── commands/
│   ├── queries/
│   ├── use-cases/
│   ├── dto/
│   ├── mappers/
│   └── ports/
│
├── infrastructure/
│   ├── persistence/
│   ├── repositories/
│   └── mappers/
│
├── presentation/
│   ├── actions/
│   ├── schemas/
│   ├── components/
│   └── view-models/
│
├── tests/
│   ├── unit/
│   └── integration/
│
└── index.ts
```

No todas las carpetas deberán crearse desde el primer día.

Solo se crearán cuando contengan código real.

---

# 10. Regla de estructura mínima

No deberán existir carpetas vacías únicamente para aparentar una arquitectura completa.

Por ejemplo, una primera versión de Accounts podrá comenzar así:

```text
src/modules/money/accounts/
├── domain/
│   ├── account.ts
│   ├── account-type.ts
│   ├── account-status.ts
│   └── account-repository.ts
│
├── application/
│   ├── create-account.ts
│   ├── list-accounts.ts
│   └── get-account-detail.ts
│
├── infrastructure/
│   └── drizzle-account-repository.ts
│
├── presentation/
│   ├── account-form-schema.ts
│   └── create-account-action.ts
│
├── tests/
│   ├── account.test.ts
│   └── create-account.test.ts
│
└── index.ts
```

La estructura crecerá conforme aumente la complejidad.

---

# 11. Capa `domain`

## Propósito

Contener las reglas y conceptos centrales del negocio.

La capa de dominio deberá ser independiente de:

- Next.js.
- React.
- Supabase.
- Drizzle.
- Vercel.
- HTTP.
- Formularios.
- Base de datos.

## Contenido permitido

- Entidades.
- Agregados.
- Value Objects.
- Servicios de dominio.
- Eventos del dominio.
- Errores del dominio.
- Invariantes.
- Interfaces de repositorio.
- Políticas financieras puras.

## Ejemplo

```text
domain/
├── account.ts
├── account-type.ts
├── account-status.ts
├── money.ts
├── currency.ts
├── account-errors.ts
└── account-repository.ts
```

## Reglas

- No podrá importar desde `application`.
- No podrá importar desde `infrastructure`.
- No podrá importar desde `presentation`.
- No podrá utilizar APIs de Next.js.
- No podrá conocer Drizzle.
- Deberá poder probarse sin navegador ni base de datos.
- Los cálculos críticos deberán expresarse aquí cuando pertenezcan al dominio.

---

# 12. Capa `application`

## Propósito

Coordinar los casos de uso del sistema.

La capa de aplicación determina qué debe ocurrir, pero delega las reglas financieras al dominio.

## Contenido permitido

- Casos de uso.
- Commands.
- Queries.
- DTOs.
- Puertos.
- Coordinadores.
- Servicios de aplicación.
- Mapeadores entre dominio y salida.
- Control transaccional abstracto.

## Ejemplos

```text
application/
├── create-account.ts
├── update-account.ts
├── deactivate-account.ts
├── list-accounts.ts
├── get-account-balance.ts
└── account-response.ts
```

## Reglas

- Puede importar desde `domain`.
- No deberá depender directamente de React.
- No deberá depender directamente de componentes.
- No deberá exponer entidades internas sin necesidad.
- No deberá contener consultas SQL.
- No deberá usar directamente clientes de Supabase.
- Las dependencias externas deberán recibirse mediante puertos o interfaces.
- Los casos de uso deberán validar autorización contextual.

---

# 13. Capa `infrastructure`

## Propósito

Implementar los detalles técnicos necesarios para ejecutar el sistema.

## Contenido permitido

- Repositorios con Drizzle.
- Esquemas de persistencia.
- Mapeadores de base de datos.
- Clientes externos.
- Adaptadores de Supabase.
- Implementaciones de almacenamiento.
- Servicios de correo.
- Integraciones.
- Implementaciones de Unit of Work.

## Ejemplo

```text
infrastructure/
├── persistence/
│   ├── account-table.ts
│   └── account-persistence-model.ts
├── repositories/
│   └── drizzle-account-repository.ts
└── mappers/
    └── account-persistence-mapper.ts
```

## Reglas

- Puede importar desde `domain`.
- Puede implementar contratos definidos por `application` o `domain`.
- No deberá contener reglas financieras.
- No deberá ser importada directamente por componentes de cliente.
- Los detalles de Drizzle no deberán escapar hacia las capas superiores.
- Los registros persistidos deberán mapearse explícitamente.

---

# 14. Capa `presentation`

## Propósito

Adaptar las capacidades del módulo a la interfaz web.

## Contenido permitido

- Server Actions.
- Esquemas de formularios.
- View Models.
- Componentes especializados.
- Presenters.
- Adaptadores HTTP.
- Transformación de errores a mensajes de usuario.

## Ejemplo

```text
presentation/
├── actions/
│   ├── create-account-action.ts
│   └── update-account-action.ts
├── schemas/
│   └── account-form-schema.ts
├── components/
│   ├── account-form.tsx
│   └── account-card.tsx
└── view-models/
    └── account-view-model.ts
```

## Reglas

- Podrá invocar la capa de aplicación.
- No podrá acceder directamente a repositorios.
- No podrá consultar tablas.
- No deberá implementar cálculos financieros.
- Los esquemas de formulario no reemplazan las invariantes del dominio.
- Los errores técnicos deberán traducirse a respuestas seguras.
- Los componentes de cliente deberán marcarse explícitamente con `use client`.

---

# 15. Módulo `identity`

```text
src/modules/identity/
├── authentication/
├── users/
├── preferences/
└── index.ts
```

## Responsabilidades

- Obtener la identidad autenticada.
- Administrar perfiles.
- Administrar preferencias.
- Resolver moneda base.
- Resolver zona horaria.
- Proteger casos de uso.
- Mantener aislamiento por usuario.

## Restricción

Identity no deberá contener reglas financieras.

---

# 16. Módulo `money`

```text
src/modules/money/
├── accounts/
├── transactions/
├── movements/
├── categories/
├── shared/
└── index.ts
```

## Responsabilidades

- Cuentas.
- Transacciones.
- Movimientos.
- Categorías.
- Saldos.
- Ingresos.
- Gastos.
- Transferencias.
- Pagos de tarjeta.
- Reversas.
- Flujo de efectivo.

## Dependencias permitidas

- `identity`, mediante contratos públicos.
- `shared`.

## Restricciones

- No deberá importar Planning.
- No deberá importar Wealth.
- No deberá importar Insights.
- No deberá importar Automation.
- Es fuente de verdad del movimiento del dinero.

---

# 17. Módulo `planning`

```text
src/modules/planning/
├── budgets/
├── goals/
├── projections/
├── shared/
└── index.ts
```

## Responsabilidades

- Presupuestos.
- Metas.
- Aportaciones.
- Planes de ahorro.
- Proyecciones.
- Escenarios.

## Dependencias permitidas

- Contratos públicos de Money.
- Contratos públicos de Identity.
- `shared`.

## Restricciones

- No podrá escribir directamente en datos de Money.
- No podrá modificar transacciones.
- No podrá consultar repositorios internos de Money.
- Las simulaciones no modificarán datos reales.

---

# 18. Módulo `wealth`

```text
src/modules/wealth/
├── assets/
├── liabilities/
├── investments/
├── net-worth/
├── valuations/
├── shared/
└── index.ts
```

## Responsabilidades

- Activos.
- Pasivos.
- Inversiones.
- Valuaciones.
- Patrimonio neto.
- Evolución patrimonial.

## Dependencias permitidas

- Contratos públicos de Money.
- Contratos públicos de Identity.
- `shared`.

## Restricciones

- No duplicará saldos de cuentas como activos manuales.
- No registrará movimientos financieros.
- No modificará transacciones.
- Las tarjetas de crédito seguirán siendo propiedad de Money.

---

# 19. Módulo `insights`

```text
src/modules/insights/
├── metrics/
├── financial-health/
├── trends/
├── alerts/
├── recommendations/
├── dashboard/
└── index.ts
```

## Responsabilidades

- Métricas.
- Comparativos.
- Tendencias.
- Salud financiera.
- Alertas.
- Recomendaciones.
- Proyecciones analíticas.
- Modelos de lectura para dashboard.

## Dependencias permitidas

- Contratos públicos de Money.
- Contratos públicos de Planning.
- Contratos públicos de Wealth.
- Contratos públicos de Identity.
- `shared`.

## Restricciones

- Insights será de lectura y análisis.
- No modificará transacciones.
- No modificará presupuestos.
- No modificará activos o pasivos.
- No será propietario de datos financieros originales.

---

# 20. Módulo `automation`

```text
src/modules/automation/
├── imports/
├── categorization/
├── reconciliation/
├── recurring-transactions/
├── integrations/
├── review-queue/
└── index.ts
```

## Responsabilidades

- Importaciones.
- Reglas automáticas.
- Conciliación.
- Clasificación sugerida.
- Procesamiento de estados de cuenta.
- Operaciones recurrentes.
- Integraciones externas.

## Dependencias permitidas

- Contratos públicos de Money.
- Contratos públicos de Identity.
- `shared`.

## Restricciones

- No creará movimientos directamente.
- Deberá solicitar a Money la creación de transacciones.
- Los registros ambiguos deberán pasar por revisión.
- Los datos importados conservarán su origen.

---

# 21. Carpeta `src/components`

## Propósito

Contener componentes visuales reutilizables que no pertenecen a un único módulo de negocio.

```text
src/components/
├── ui/
├── layout/
├── feedback/
├── navigation/
└── data-display/
```

## `ui`

Componentes base de shadcn/ui adaptados al proyecto.

Ejemplos:

- Button.
- Input.
- Dialog.
- Select.
- Card.
- Table.

## `layout`

Componentes generales de estructura.

Ejemplos:

- AppShell.
- PageHeader.
- Sidebar.
- ContentContainer.

## `feedback`

Componentes de comunicación.

Ejemplos:

- EmptyState.
- ErrorState.
- LoadingState.
- ConfirmDialog.

## `data-display`

Componentes genéricos de representación.

Ejemplos:

- CurrencyAmount.
- Percentage.
- TrendIndicator.
- StatusBadge.

## Reglas

- No deberán contener reglas específicas de un Bounded Context.
- No deberán consultar datos directamente.
- No deberán conocer repositorios.
- Un componente específico de Accounts deberá vivir dentro del módulo Money.
- Un componente compartido deberá ser realmente reutilizable.
- No se moverá código a `components` solo para reducir la profundidad de carpetas.

---

# 22. Carpeta `src/shared`

## Propósito

Contener código estable y reutilizable que no pertenece a un contexto específico.

```text
src/shared/
├── domain/
├── application/
├── presentation/
├── validation/
├── errors/
├── dates/
├── money/
└── types/
```

## Ejemplos permitidos

- `EntityId`.
- `Result`.
- `DomainError`.
- `Currency`.
- `Money`.
- Utilidades de fechas.
- Paginación genérica.
- Tipos de respuesta comunes.
- Validadores técnicos.
- Formateadores de presentación.

## Reglas

- `shared` no deberá convertirse en un contenedor genérico de cualquier código.
- El código debe permanecer en su módulo salvo que tenga reutilización demostrada.
- `shared` no podrá depender de módulos.
- Los módulos podrán depender de `shared`.
- No deberán existir reglas específicas de Accounts, Transactions o Goals en esta carpeta.
- Los Value Objects financieros comunes podrán vivir aquí cuando sean utilizados por varios contextos.

---

# 23. Carpeta `src/infrastructure`

## Propósito

Contener infraestructura transversal compartida por varios módulos.

```text
src/infrastructure/
├── database/
│   ├── client.ts
│   ├── schema/
│   ├── transaction-manager.ts
│   └── index.ts
├── auth/
│   ├── server-client.ts
│   ├── browser-client.ts
│   └── current-user.ts
├── storage/
├── logging/
├── config/
└── observability/
```

## Diferencia con infraestructura de módulo

La infraestructura transversal contiene capacidades técnicas comunes.

Ejemplos:

- Cliente PostgreSQL.
- Configuración de Drizzle.
- Cliente Supabase.
- Logger.
- Variables de entorno.
- Storage compartido.

La infraestructura específica de un módulo contiene implementaciones propias de ese dominio.

Ejemplo:

```text
src/modules/money/accounts/infrastructure/
└── drizzle-account-repository.ts
```

---

# 24. Esquema de base de datos

Las definiciones de tablas podrán organizarse por contexto dentro de:

```text
src/infrastructure/database/schema/
├── identity/
├── money/
├── planning/
├── wealth/
├── insights/
├── automation/
└── index.ts
```

Ejemplo:

```text
src/infrastructure/database/schema/money/
├── accounts.ts
├── transactions.ts
├── movements.ts
├── categories.ts
└── index.ts
```

## Reglas

- Las tablas deberán agruparse según el contexto propietario.
- Las relaciones entre contextos deberán ser explícitas.
- Un módulo no deberá importar tablas internas de otro para ejecutar sus casos de uso.
- Los esquemas Drizzle son infraestructura, no dominio.
- La definición completa se documentará en `database.md`.

---

# 25. Carpeta `drizzle`

```text
drizzle/
├── migrations/
└── meta/
```

## Propósito

Contener los archivos generados y administrados por Drizzle Kit.

## Reglas

- Las migraciones deberán versionarse en Git.
- No deberán modificarse migraciones aplicadas en entornos compartidos.
- Toda migración deberá revisarse antes de ejecutarse.
- Las migraciones destructivas requerirán atención especial.
- Los datos financieros históricos no deberán eliminarse por migraciones ordinarias.

---

# 26. Carpeta `src/test`

## Propósito

Contener utilidades compartidas para pruebas.

```text
src/test/
├── builders/
├── factories/
├── fixtures/
├── mocks/
├── database/
└── setup.ts
```

## Ejemplos

- AccountBuilder.
- TransactionBuilder.
- FakeClock.
- FakeIdGenerator.
- TestDatabase.
- AuthenticatedUserFixture.

## Reglas

- Las utilidades de prueba no deberán importarse desde código de producción.
- Las pruebas unitarias permanecerán cerca del módulo probado.
- Las fixtures deberán evitar datos personales reales.
- Los builders deberán expresar el lenguaje del dominio.

---

# 27. Pruebas cercanas al módulo

Las pruebas unitarias y de integración deberán vivir cerca de la capacidad que validan.

Ejemplo:

```text
src/modules/money/transactions/
├── domain/
├── application/
├── infrastructure/
├── presentation/
└── tests/
    ├── unit/
    │   ├── transaction.test.ts
    │   └── transfer-policy.test.ts
    └── integration/
        └── drizzle-transaction-repository.test.ts
```

Esto facilita:

- Descubrir las pruebas.
- Mantenerlas junto con el código.
- Mover una capacidad completa.
- Evitar una carpeta global difícil de navegar.

---

# 28. Pruebas end-to-end

Las pruebas de experiencia completa vivirán fuera de `src`.

```text
tests/
└── e2e/
    ├── auth/
    ├── accounts/
    ├── transactions/
    ├── budgets/
    └── dashboard/
```

Ejemplo:

```text
tests/e2e/transactions/
├── register-expense.spec.ts
├── register-transfer.spec.ts
└── pay-credit-card.spec.ts
```

---

# 29. API pública de los módulos

Cada módulo o capacidad deberá exponer un punto de entrada mediante `index.ts`.

Ejemplo:

```text
src/modules/money/accounts/index.ts
```

Podrá exportar:

- Casos de uso públicos.
- DTOs de salida.
- Contratos públicos.
- Tipos explícitamente compartidos.
- Errores que otras capas necesiten manejar.

No deberá exportar:

- Tablas Drizzle.
- Repositorios concretos.
- Mapeadores internos.
- Funciones auxiliares privadas.
- Detalles de infraestructura.

## Ejemplo conceptual

```ts
export { createAccount } from "./application/create-account";
export { listAccounts } from "./application/list-accounts";
export type { AccountResponse } from "./application/account-response";
```

---

# 30. Importaciones entre módulos

Las importaciones entre módulos deberán realizarse exclusivamente a través de su API pública.

Correcto:

```ts
import { getMonthlyCashFlow } from "@/modules/money";
```

Incorrecto:

```ts
import { DrizzleTransactionRepository } from "@/modules/money/transactions/infrastructure/repositories/drizzle-transaction-repository";
```

## Regla

Ningún módulo deberá acceder a carpetas internas de otro módulo.

---

# 31. Matriz de dependencias

| Módulo     | Puede depender de                                                 |
| ---------- | ----------------------------------------------------------------- |
| Identity   | Shared, infraestructura transversal                               |
| Money      | Identity, Shared                                                  |
| Planning   | Identity, Money público, Shared                                   |
| Wealth     | Identity, Money público, Shared                                   |
| Insights   | Identity, Money público, Planning público, Wealth público, Shared |
| Automation | Identity, Money público, Shared                                   |

## Dependencias prohibidas

- Money → Planning
- Money → Wealth
- Money → Insights
- Money → Automation
- Planning → Insights
- Wealth → Insights
- Identity → cualquier módulo financiero
- Shared → cualquier módulo

---

# 32. Flujo de dependencias por capas

Dentro de un módulo, la dirección permitida será:

```text
Presentation
     ↓
Application
     ↓
Domain
     ↑
Infrastructure
```

La infraestructura implementa contratos definidos hacia el interior.

Otra forma de representarlo:

```text
Presentation ─────► Application ─────► Domain
                         ▲                ▲
                         │                │
                  Infrastructure ─────────┘
```

## Regla central

El dominio no conoce las capas externas.

---

# 33. Composition Root

La creación y conexión de dependencias deberá ocurrir en puntos de composición controlados.

Una posible estructura será:

```text
src/infrastructure/container/
├── money-container.ts
├── planning-container.ts
├── wealth-container.ts
└── index.ts
```

Ejemplo conceptual:

```ts
export function createMoneyDependencies() {
  const accountRepository = new DrizzleAccountRepository(db);

  return {
    createAccount: new CreateAccount(accountRepository),
    listAccounts: new ListAccounts(accountRepository),
  };
}
```

La implementación exacta podrá simplificarse inicialmente.

No se incorporará un contenedor de inyección de dependencias externo sin necesidad demostrada.

---

# 34. Server Actions

Las Server Actions deberán vivir dentro de la capa de presentación de la capacidad propietaria.

Ejemplo:

```text
src/modules/money/accounts/presentation/actions/
├── create-account-action.ts
└── update-account-action.ts
```

## Responsabilidades

- Leer datos del formulario.
- Validar el payload.
- Resolver al usuario autenticado.
- Invocar un caso de uso.
- Traducir el resultado.
- Revalidar rutas cuando corresponda.
- Redirigir cuando sea necesario.

## Restricciones

Una Server Action no deberá:

- Consultar tablas directamente.
- Calcular saldos.
- Construir movimientos manualmente.
- Implementar invariantes.
- Exponer errores internos.
- Confiar en un `userId` enviado por el navegador.

---

# 35. Route Handlers

Los Route Handlers se utilizarán cuando exista una necesidad HTTP explícita.

Ejemplos:

- Webhooks.
- API para una futura aplicación móvil.
- Health checks.
- Integraciones externas.
- Descargas.
- Endpoints requeridos por terceros.

## Estructura

```text
src/app/api/v1/accounts/route.ts
```

El Route Handler deberá delegar al módulo correspondiente.

La lógica reutilizable no deberá quedar atrapada dentro del endpoint.

---

# 36. Componentes especializados

Los componentes propios de una funcionalidad deberán vivir dentro de su módulo.

Ejemplo:

```text
src/modules/planning/budgets/presentation/components/
├── budget-card.tsx
├── budget-progress.tsx
└── budget-form.tsx
```

Los componentes verdaderamente genéricos deberán vivir en `src/components`.

## Criterio

Un componente pertenece al módulo cuando utiliza lenguaje o reglas específicas del dominio.

---

# 37. Convenciones de nombres

## Archivos y carpetas

Se utilizará `kebab-case`.

```text
create-account.ts
account-form.tsx
credit-card-payment.ts
```

## Tipos, clases y componentes

Se utilizará `PascalCase`.

```text
Account
CreateAccount
AccountForm
```

## Funciones y variables

Se utilizará `camelCase`.

```text
createAccount
accountRepository
monthlyCashFlow
```

## Constantes

Se utilizará `UPPER_SNAKE_CASE` cuando corresponda.

```text
MAX_CATEGORY_DEPTH
DEFAULT_PAGE_SIZE
```

## Base de datos

Las tablas y columnas utilizarán `snake_case`.

```text
financial_accounts
account_id
created_at
```

Los nombres definitivos se documentarán en `database.md`.

---

# 38. Alias de importación

El proyecto utilizará alias mediante `tsconfig.json`.

Ejemplos:

```text
@/app
@/components
@/modules
@/shared
@/infrastructure
@/test
```

Ejemplo:

```ts
import { Money } from "@/shared/money/money";
```

No deberán utilizarse rutas relativas excesivamente profundas.

Incorrecto:

```ts
import { Money } from "../../../../../../shared/money/money";
```

---

# 39. Archivos `index.ts`

Los archivos `index.ts` deberán utilizarse como fronteras explícitas.

No se crearán barrels indiscriminados en todas las carpetas.

## Uso permitido

- API pública de un módulo.
- API pública de una capacidad.
- Exportación agrupada de esquema.
- Configuración controlada.

## Riesgo

Los barrels excesivos pueden:

- Ocultar dependencias.
- Crear ciclos.
- Dificultar tree shaking.
- Hacer ambiguo el origen de una importación.

---

# 40. Código compartido

Antes de mover código a `shared`, deberán cumplirse al menos estas condiciones:

1. Es utilizado por más de un módulo.
2. No contiene lenguaje específico de un contexto.
3. Tiene una responsabilidad estable.
4. No introduce dependencias circulares.
5. Su ubicación compartida mejora realmente la arquitectura.

La duplicación pequeña y temporal puede ser preferible a una abstracción prematura.

---

# 41. Utilidades

No se creará una carpeta global genérica llamada `utils` como destino de código sin propietario.

Las utilidades deberán agruparse por responsabilidad.

Correcto:

```text
src/shared/dates/
src/shared/money/
src/shared/validation/
src/infrastructure/logging/
```

Incorrecto:

```text
src/utils/
├── helpers.ts
├── functions.ts
└── misc.ts
```

---

# 42. Manejo de errores

Los errores deberán organizarse por capa.

## Dominio

```text
domain/errors/
```

Ejemplos:

- AccountInactiveError.
- InvalidTransferError.
- TransactionAlreadyReversedError.

## Aplicación

Ejemplos:

- ResourceNotFound.
- AccessDenied.
- UseCaseConflict.

## Infraestructura

Los errores técnicos deberán adaptarse antes de escapar de la capa.

## Presentación

Los errores deberán convertirse a mensajes seguros y comprensibles.

---

# 43. Validaciones

Las validaciones se dividirán en dos grupos.

## Validación de entrada

Ubicación:

```text
presentation/schemas/
```

Tecnología:

- Zod.

Ejemplos:

- Campo requerido.
- Formato de fecha.
- Longitud máxima.
- UUID válido.

## Reglas del dominio

Ubicación:

```text
domain/
```

Ejemplos:

- Una transferencia requiere cuentas diferentes.
- Una cuenta inactiva no acepta movimientos.
- Una meta debe tener monto mayor a cero.
- Un movimiento confirmado es inmutable.

Las validaciones de Zod no sustituirán las invariantes del dominio.

---

# 44. Modelos y DTOs

Se diferenciarán claramente los siguientes conceptos:

## Entidad de dominio

Representa comportamiento y reglas.

```text
Account
Transaction
Goal
```

## Modelo de persistencia

Representa filas de base de datos.

```text
AccountRow
TransactionRow
```

## DTO de entrada

Representa datos aceptados por un caso de uso.

```text
CreateAccountCommand
```

## DTO de salida

Representa información entregada a presentación.

```text
AccountResponse
```

## View Model

Representa información preparada específicamente para la UI.

```text
AccountCardViewModel
```

No se utilizará un único objeto para todas las capas.

---

# 45. Eventos del dominio

Los eventos del dominio deberán vivir dentro del módulo propietario.

Ejemplo:

```text
src/modules/money/transactions/domain/events/
├── transaction-confirmed.ts
└── transaction-reversed.ts
```

Los handlers podrán vivir en la capa de aplicación.

Ejemplo:

```text
application/event-handlers/
```

Durante el MVP, los eventos podrán procesarse de forma síncrona dentro del monolito.

No se incorporará una plataforma externa de mensajería sin una necesidad real.

---

# 46. Queries y modelos de lectura

Para consultas complejas, especialmente del dashboard, podrán utilizarse modelos de lectura específicos.

Ejemplo:

```text
src/modules/insights/dashboard/
├── application/
│   └── get-monthly-dashboard.ts
├── infrastructure/
│   └── drizzle-monthly-dashboard-query.ts
└── presentation/
    └── monthly-dashboard-view-model.ts
```

## Regla

No será obligatorio reconstruir cada dashboard cargando agregados completos cuando una consulta de lectura optimizada sea más apropiada.

Las optimizaciones de lectura no deberán convertirse en fuentes de verdad para escrituras.

---

# 47. Organización de documentación

La carpeta `docs` continuará organizada así:

```text
docs/
├── 00-product/
│   ├── product-vision.md
│   ├── principles.md
│   ├── roadmap.md
│   └── glossary.md
│
├── 01-domain/
│   ├── bounded-contexts.md
│   ├── accounts.md
│   ├── transactions.md
│   ├── movements.md
│   ├── categories.md
│   ├── budgets.md
│   ├── goals.md
│   ├── assets.md
│   └── liabilities.md
│
├── 02-architecture/
│   ├── tech-stack.md
│   ├── folder-structure.md
│   ├── database.md
│   └── decisions/
│
├── 03-features/
├── 04-api/
├── 05-ui/
└── 06-ideas/
```

## Regla

Los documentos deberán actualizarse cuando una decisión implementada cambie el comportamiento descrito.

---

# 48. Contexto para inteligencia artificial

## `AGENTS.md`

Contendrá instrucciones operativas para Codex y otros agentes.

## `.ai/PROJECT_CONTEXT.md`

Contendrá una síntesis del producto, dominio, arquitectura y estado actual.

## `.ai/CURRENT_STATE.md`

Indicará:

- Fase actual.
- Funcionalidad en desarrollo.
- Decisiones pendientes.
- Último incremento completado.
- Próximo objetivo.

## Reglas

- Los archivos de contexto no deberán contradecir la documentación oficial.
- `docs` será la fuente de verdad.
- Los agentes deberán leer primero `AGENTS.md`.
- Las implementaciones deberán respetar los límites de los módulos.
- Ningún agente deberá crear dependencias nuevas sin justificarlas.

---

# 49. Estructura inicial recomendada

Al comenzar la implementación no será necesario crear todas las carpetas futuras.

La primera estructura operativa podrá ser:

```text
src/
├── app/
│   ├── (auth)/
│   ├── (private)/
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
│
├── components/
│   └── ui/
│
├── modules/
│   ├── identity/
│   │   └── authentication/
│   └── money/
│       └── accounts/
│
├── shared/
│   ├── errors/
│   ├── money/
│   └── types/
│
├── infrastructure/
│   ├── auth/
│   ├── config/
│   └── database/
│
└── test/
```

Se agregarán módulos y capacidades conforme entren al desarrollo.

---

# 50. Ejemplo completo: crear una cuenta

El flujo conceptual será:

```text
src/app/(private)/accounts/new/page.tsx
        │
        ▼
AccountForm
        │
        ▼
createAccountAction
        │
        ▼
CreateAccountUseCase
        │
        ▼
Account.create(...)
        │
        ▼
AccountRepository
        │
        ▼
DrizzleAccountRepository
        │
        ▼
PostgreSQL
```

Ubicación de los elementos:

```text
src/app/(private)/accounts/new/page.tsx

src/modules/money/accounts/presentation/components/account-form.tsx

src/modules/money/accounts/presentation/actions/create-account-action.ts

src/modules/money/accounts/application/create-account.ts

src/modules/money/accounts/domain/account.ts

src/modules/money/accounts/domain/account-repository.ts

src/modules/money/accounts/infrastructure/drizzle-account-repository.ts
```

---

# 51. Ejemplo completo: registrar una transferencia

```text
TransferForm
     │
     ▼
registerTransferAction
     │
     ▼
RegisterTransferUseCase
     │
     ├── valida usuario
     ├── obtiene cuentas
     ├── ejecuta reglas
     └── crea transacción
             │
             ├── movimiento origen
             └── movimiento destino
                     │
                     ▼
             TransactionRepository
                     │
                     ▼
             Transacción de PostgreSQL
```

Todo el proceso pertenece al módulo Money.

Planning, Wealth e Insights no participan en la escritura de la transferencia.

---

# 52. Prevención de dependencias circulares

Para evitar ciclos:

- Los módulos dependerán de contratos públicos.
- Shared no dependerá de módulos.
- Los eventos no importarán handlers.
- Los DTOs compartidos se mantendrán mínimos.
- Las implementaciones concretas se conectarán en el Composition Root.
- Los módulos consumidores no importarán infraestructura ajena.
- Se podrán incorporar reglas ESLint para restringir imports.

Ejemplo de ciclo prohibido:

```text
Money → Planning → Insights → Money
```

---

# 53. Reglas de acceso a base de datos

- Solo la infraestructura podrá utilizar el cliente Drizzle.
- Los componentes no podrán importar `db`.
- Las Server Actions no podrán consultar tablas directamente.
- Los casos de uso utilizarán repositorios o query ports.
- Las consultas analíticas deberán tener un propietario claro.
- Las transacciones de base de datos deberán coordinar operaciones atómicas.
- Ningún módulo escribirá tablas propiedad de otro módulo.

---

# 54. Reglas de seguridad estructural

- El código de cliente no podrá importar módulos exclusivos de servidor.
- Los archivos sensibles podrán utilizar `server-only`.
- Las credenciales administrativas permanecerán en infraestructura.
- La identidad autenticada se resolverá en servidor.
- Los repositorios deberán recibir el identificador del propietario validado.
- Las consultas deberán filtrar por el usuario autenticado.
- Los DTOs enviados al cliente no incluirán información interna innecesaria.

---

# 55. Crecimiento futuro

La estructura deberá permitir, sin obligar, evoluciones como:

- Extraer un módulo a un paquete independiente.
- Crear una aplicación móvil consumiendo casos de uso mediante API.
- Crear procesos en background.
- Separar Insights para cargas analíticas.
- Incorporar un workspace con múltiples aplicaciones.
- Extraer Automation a un servicio independiente.
- Crear un paquete compartido de dominio.

Estas evoluciones solo se realizarán cuando exista una necesidad comprobada.

---

# 56. Tecnologías y estructura

La arquitectura no deberá depender completamente de una herramienta específica.

Por ejemplo:

- El dominio no dependerá de Drizzle.
- La aplicación no dependerá de Vercel.
- Money no dependerá de Supabase Auth.
- Los componentes no dependerán de PostgreSQL.
- Los casos de uso no dependerán de rutas de Next.js.

Esto permitirá reemplazar infraestructura sin reescribir el núcleo financiero.

---

# 57. Decisiones principales

## FS-001

El código se organizará principalmente por módulos de negocio.

## FS-002

Cada módulo podrá dividirse en Domain, Application, Infrastructure y Presentation.

## FS-003

La carpeta `app` será un adaptador de presentación, no el centro de la lógica.

## FS-004

Los Bounded Contexts se implementarán dentro de un monolito modular.

## FS-005

Las importaciones entre módulos se realizarán mediante APIs públicas.

## FS-006

Shared no será un contenedor genérico de código sin propietario.

## FS-007

Drizzle y Supabase permanecerán en infraestructura.

## FS-008

Las reglas financieras permanecerán en dominio y aplicación.

## FS-009

Las pruebas unitarias vivirán cerca de los módulos.

## FS-010

Las pruebas end-to-end vivirán en `tests/e2e`.

## FS-011

No se crearán carpetas vacías ni abstracciones prematuras.

## FS-012

La estructura deberá reflejar el lenguaje ubicuo definido en el glosario.

---

# 58. Restricciones

- No crear una carpeta global `services` para toda la aplicación.
- No crear una carpeta global `repositories` para todos los contextos.
- No importar tablas desde componentes.
- No implementar casos de uso completos dentro de Server Actions.
- No compartir entidades de dominio entre contextos sin un contrato.
- No utilizar `shared` para romper límites.
- No crear microservicios prematuramente.
- No duplicar modelos financieros en varias capas sin una razón.
- No exponer implementaciones internas mediante barrels globales.
- No permitir dependencias circulares.

---

# 59. Criterios para evaluar la estructura

Una nueva ubicación será correcta cuando:

1. El propietario funcional sea evidente.
2. La dependencia apunte hacia el interior.
3. El código pueda probarse adecuadamente.
4. No rompa un Bounded Context.
5. No exponga infraestructura a presentación.
6. No introduzca una abstracción innecesaria.
7. Utilice el lenguaje oficial del dominio.
8. Sea comprensible para otro desarrollador o agente de IA.

---

# 60. Impacto en el producto

Esta estructura permitirá que **Mis Finanzas** mantenga un dominio financiero sólido dentro de una aplicación Next.js sin mezclar reglas de negocio, componentes, consultas y detalles de infraestructura.

El enfoque modular facilitará:

- Desarrollar capacidades de forma incremental.
- Proteger la integridad del modelo financiero.
- Mantener las reglas cerca de sus conceptos.
- Probar cada módulo de manera aislada.
- Trabajar con Codex sobre límites claramente definidos.
- Reemplazar tecnologías sin afectar el dominio.
- Incorporar nuevas capacidades sin convertir el repositorio en una estructura desordenada.
- Evolucionar el producto durante varios años.

La estructura deberá mantenerse suficientemente rigurosa para proteger el dominio y suficientemente pragmática para permitir que un proyecto personal avance sin burocracia innecesaria.

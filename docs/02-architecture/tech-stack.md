# Mis Finanzas

# Architecture Document

## Technology Stack

**Archivo:** `docs/02-architecture/tech-stack.md`
**Versión:** 1.0
**Estado:** Aprobado
**Última actualización:** 10 de julio de 2026

---

# 1. Objetivo

Este documento define el stack tecnológico inicial de **Mis Finanzas**.

La selección tecnológica busca construir una aplicación:

- Full-stack.
- Modular.
- Fácil de desplegar.
- Económica para uso personal.
- Compatible con plataformas serverless.
- Preparada para evolucionar sin administrar servidores.
- Adecuada para trabajar con herramientas de inteligencia artificial como Codex.
- Capaz de mantenerse durante varios años.

El stack deberá favorecer la simplicidad operativa sin sacrificar calidad, seguridad ni capacidad de crecimiento.

---

# 2. Principios de selección tecnológica

Las tecnologías utilizadas en el proyecto deberán cumplir, en la medida de lo posible, con los siguientes criterios:

1. Tener soporte activo y una comunidad sólida.
2. Poder ejecutarse sin administrar infraestructura propia.
3. Integrarse correctamente con Vercel.
4. Permitir desarrollo full-stack con TypeScript.
5. Contar con una capa gratuita suficiente para el uso personal inicial.
6. Facilitar pruebas automatizadas.
7. Favorecer un monolito modular.
8. Evitar dependencias innecesarias.
9. Mantener una experiencia de desarrollo sencilla.
10. Permitir migraciones futuras sin reescribir completamente el sistema.

---

# 3. Resumen del stack

| Área                       | Tecnología                       |
| -------------------------- | -------------------------------- |
| Lenguaje                   | TypeScript                       |
| Framework full-stack       | Next.js                          |
| Librería de interfaz       | React                            |
| Estilos                    | Tailwind CSS                     |
| Componentes UI             | shadcn/ui                        |
| Base de datos              | PostgreSQL                       |
| Plataforma de datos        | Supabase                         |
| ORM                        | Drizzle ORM                      |
| Autenticación              | Supabase Auth                    |
| Almacenamiento de archivos | Supabase Storage                 |
| Hosting y despliegue       | Vercel                           |
| Repositorio                | GitHub                           |
| Administrador de paquetes  | pnpm                             |
| Validación                 | Zod                              |
| Formularios                | React Hook Form                  |
| Pruebas unitarias          | Vitest                           |
| Pruebas de componentes     | React Testing Library            |
| Pruebas end-to-end         | Playwright                       |
| Calidad de código          | ESLint                           |
| Formato                    | Prettier                         |
| CI                         | GitHub Actions                   |
| Monitoreo inicial          | Vercel y registros de aplicación |

---

# 4. Lenguaje principal

## TypeScript

TypeScript será el lenguaje principal del proyecto.

Se utilizará tanto para frontend como para backend.

### Motivos

- Permite compartir tipos y contratos.
- Reduce errores durante el desarrollo.
- Tiene integración natural con Next.js.
- Facilita la refactorización.
- Mejora la comprensión del dominio.
- Es compatible con Vercel y Supabase.
- Permite trabajar con una sola base tecnológica.
- Tiene buen soporte en herramientas de asistencia por IA.

### Reglas

- El proyecto deberá utilizar modo estricto.
- No deberá utilizarse `any` salvo una justificación explícita.
- Los tipos del dominio no deberán depender de componentes de interfaz.
- Los contratos externos deberán validarse en tiempo de ejecución.
- Los tipos generados desde la base de datos no sustituirán a los modelos del dominio.

---

# 5. Framework full-stack

## Next.js

Next.js será el framework principal de la aplicación.

Permitirá implementar frontend y backend dentro del mismo repositorio.

### Responsabilidades

- Renderizado de páginas.
- Navegación.
- Componentes de servidor.
- Componentes de cliente cuando sean necesarios.
- Server Actions.
- Route Handlers.
- Middleware.
- Manejo de sesiones.
- Integración con Vercel.
- Generación de metadatos.
- Optimización de recursos.

### Enfoque

Se utilizará el App Router.

La aplicación será construida como un **monolito modular full-stack**.

No se crearán microservicios durante las fases iniciales.

### Reglas

- Los componentes de servidor serán la opción predeterminada.
- Los componentes de cliente se utilizarán únicamente cuando exista interacción que los requiera.
- Las reglas del dominio no deberán implementarse directamente en páginas o componentes.
- Los Route Handlers no deberán contener lógica de negocio compleja.
- Las Server Actions deberán delegar las operaciones a la capa de aplicación.
- La estructura de rutas no determinará la estructura interna del dominio.

---

# 6. Interfaz de usuario

## React

React será la base de la interfaz proporcionada por Next.js.

La interfaz deberá mantenerse separada de las reglas del dominio.

### Responsabilidades

- Representar información.
- Capturar acciones del usuario.
- Administrar interacción local.
- Mostrar estados de carga y error.
- Consumir casos de uso de la aplicación.

### Restricciones

- Los componentes no deberán realizar consultas directas a tablas.
- Los componentes no deberán calcular saldos, patrimonio o indicadores financieros.
- La lógica financiera deberá permanecer en los módulos de dominio y aplicación.
- Los componentes reutilizables no deberán depender de módulos financieros específicos.

---

# 7. Sistema de estilos

## Tailwind CSS

Tailwind CSS será utilizado para construir la interfaz visual.

### Motivos

- Integración natural con Next.js.
- Rapidez de desarrollo.
- Consistencia visual.
- Facilidad para construir diseños responsivos.
- Reducción de hojas de estilo globales difíciles de mantener.

### Reglas

- Se definirán tokens de diseño comunes.
- No deberán repetirse combinaciones extensas de clases en múltiples componentes.
- Los colores financieros deberán tener significado consistente.
- No se dependerá únicamente del color para comunicar estados.
- La interfaz deberá soportar diseño responsivo desde el inicio.

---

# 8. Componentes de interfaz

## shadcn/ui

shadcn/ui será utilizado como base para los componentes comunes.

Ejemplos:

- Botones.
- Campos de texto.
- Selectores.
- Diálogos.
- Tablas.
- Menús.
- Tarjetas.
- Alertas.
- Formularios.

### Motivos

- Los componentes se incorporan al código del proyecto.
- Permite personalización completa.
- Evita depender de una librería cerrada.
- Tiene buena integración con Tailwind CSS.
- Proporciona una base accesible.

### Restricciones

- Los componentes deberán adaptarse a la identidad visual de Mis Finanzas.
- No se instalarán componentes que no sean utilizados.
- Los componentes financieros especializados deberán construirse dentro del proyecto.
- La librería no determinará la arquitectura de la interfaz.

---

# 9. Base de datos

## PostgreSQL

PostgreSQL será la base de datos relacional principal.

### Motivos

- Integridad transaccional.
- Restricciones y relaciones robustas.
- Soporte para consultas analíticas.
- Compatibilidad con Supabase.
- Tipos de datos adecuados para información financiera.
- Buen soporte para índices.
- Capacidad de evolución.

### Reglas financieras

- Los montos monetarios deberán utilizar tipos decimales exactos.
- Nunca deberán almacenarse montos financieros utilizando tipos de punto flotante.
- Todas las entidades deberán estar aisladas por usuario o espacio financiero.
- La base de datos deberá proteger invariantes estructurales mediante restricciones.
- Los saldos no deberán utilizarse como fuente de verdad persistida.
- Las migraciones deberán conservar el historial y la integridad financiera.

---

# 10. Plataforma de datos

## Supabase

Supabase proporcionará la infraestructura administrada para la capa de datos.

### Capacidades iniciales

- PostgreSQL administrado.
- Autenticación.
- Administración de usuarios.
- Storage.
- Políticas de seguridad.
- Herramientas de administración.
- Conexiones compatibles con aplicaciones serverless.

### Uso previsto

Supabase será utilizado inicialmente para:

- Persistencia.
- Autenticación.
- Separación de datos.
- Archivos futuros, como comprobantes o estados de cuenta.
- Políticas de acceso a nivel de fila cuando corresponda.

### Reglas

- Las credenciales administrativas nunca deberán exponerse al navegador.
- Las consultas privilegiadas deberán ejecutarse exclusivamente del lado servidor.
- Las políticas de seguridad deberán complementar, no sustituir, las validaciones de la aplicación.
- Los datos financieros deberán estar protegidos mediante aislamiento por usuario.
- Los secretos deberán administrarse mediante variables de entorno.
- No se accederá directamente a la base de datos desde componentes de cliente.

---

# 11. ORM

## Drizzle ORM

Drizzle ORM será utilizado para mapear y consultar PostgreSQL.

### Motivos

- Integración sólida con TypeScript.
- Control explícito sobre el esquema.
- Consultas cercanas a SQL.
- Bajo nivel de abstracción.
- Compatibilidad con entornos serverless.
- Soporte para migraciones.
- Inferencia de tipos.

### Responsabilidades

- Definir el esquema técnico.
- Ejecutar consultas.
- Administrar relaciones.
- Generar y aplicar migraciones.
- Proporcionar tipos derivados de persistencia.

### Restricciones

- Las entidades de Drizzle pertenecen a infraestructura.
- Los modelos de persistencia no deberán convertirse automáticamente en modelos de dominio.
- Los repositorios deberán ocultar los detalles de Drizzle al resto de la aplicación.
- Las reglas financieras no deberán implementarse en consultas aisladas sin una capa de dominio.
- Las migraciones deberán revisarse antes de aplicarse.

---

# 12. Autenticación

## Supabase Auth

Supabase Auth será utilizado para administrar la identidad y las sesiones.

### Alcance inicial

- Inicio de sesión.
- Cierre de sesión.
- Recuperación de acceso.
- Administración de sesión.
- Protección de rutas.
- Asociación entre usuario e información financiera.

### Métodos iniciales

La primera versión priorizará autenticación mediante correo electrónico.

Otros proveedores podrán incorporarse posteriormente.

### Reglas

- Toda operación financiera deberá ejecutarse dentro del contexto de un usuario autenticado.
- Nunca se confiará únicamente en un identificador enviado por el cliente.
- El usuario propietario deberá obtenerse desde la sesión validada.
- Las rutas privadas deberán validar la sesión del lado servidor.
- Los errores de autenticación no deberán exponer información sensible.

---

# 13. Almacenamiento de archivos

## Supabase Storage

Supabase Storage será utilizado cuando el sistema incorpore archivos.

### Casos previstos

- Tickets.
- Comprobantes.
- Estados de cuenta.
- Documentos de activos.
- Evidencias de transacciones.
- Fotografías de activos.

### Estado inicial

El almacenamiento de archivos no es obligatorio para el primer incremento del MVP.

Su uso comenzará cuando exista una funcionalidad que lo justifique.

### Reglas

- Los archivos financieros serán privados.
- El acceso deberá realizarse mediante autorización.
- Deberán definirse límites de tamaño y tipos permitidos.
- Los nombres físicos no deberán revelar información sensible.
- Los archivos deberán estar relacionados con su entidad propietaria.

---

# 14. Validación

## Zod

Zod será utilizado para validar información en tiempo de ejecución.

### Casos de uso

- Formularios.
- Parámetros.
- Variables de entorno.
- Payloads.
- Respuestas de servicios externos.
- Importación de archivos.
- Contratos entre capas.

### Reglas

- Los tipos TypeScript no sustituyen la validación de datos externos.
- Toda entrada del usuario deberá validarse.
- Las validaciones de presentación no sustituirán las reglas del dominio.
- Los errores deberán transformarse a mensajes comprensibles.
- Los esquemas compartidos deberán ubicarse cerca del módulo propietario.

---

# 15. Formularios

## React Hook Form

React Hook Form será utilizado para formularios interactivos.

### Motivos

- Buena integración con React.
- Manejo eficiente del estado.
- Compatibilidad con Zod.
- Soporte para formularios complejos.
- Reducción de renderizados innecesarios.

### Reglas

- La validación del formulario deberá alinearse con los contratos de aplicación.
- La interfaz deberá mostrar errores por campo y errores generales.
- Los formularios no deberán contener reglas financieras complejas.
- Las respuestas del servidor serán la fuente final de validación.

---

# 16. Administración de estado

Durante el MVP se priorizarán las capacidades nativas de React y Next.js.

### Estrategia inicial

- Estado local con React.
- Estado derivado desde el servidor.
- Parámetros de URL para filtros.
- Server Components para datos iniciales.
- Server Actions o Route Handlers para mutaciones.
- Caché controlada por Next.js cuando corresponda.

### Decisión

No se incorporará inicialmente una librería global de estado.

Herramientas como Zustand o Redux solo se agregarán cuando exista una necesidad real y documentada.

---

# 17. Acceso y sincronización de datos

La estrategia predeterminada será obtener la información desde el servidor.

### Lecturas

Las lecturas podrán realizarse mediante:

- Server Components.
- Servicios de aplicación ejecutados en servidor.
- Route Handlers cuando exista una API necesaria.

### Escrituras

Las escrituras podrán realizarse mediante:

- Server Actions.
- Route Handlers.
- Casos de uso de aplicación.

### Decisión

No se incorporará inicialmente una librería adicional de sincronización de datos.

TanStack Query podrá evaluarse si las interacciones del cliente requieren caché avanzada, revalidación o actualizaciones optimistas complejas.

---

# 18. Pruebas unitarias

## Vitest

Vitest será utilizado para pruebas unitarias y pruebas de servicios.

### Prioridades

- Reglas del dominio.
- Casos de uso.
- Cálculos financieros.
- Validadores.
- Mapeadores.
- Repositorios mediante pruebas de integración cuando corresponda.

### Reglas

- Los cálculos financieros críticos deberán tener pruebas.
- Toda corrección de un error financiero deberá agregar una prueba de regresión.
- Las pruebas deberán evitar depender de detalles visuales.
- Las pruebas del dominio deberán ejecutarse sin navegador.

---

# 19. Pruebas de componentes

## React Testing Library

React Testing Library será utilizada para validar el comportamiento de los componentes.

### Enfoque

Las pruebas deberán aproximarse a la interacción real del usuario.

Se validará:

- Información visible.
- Formularios.
- Mensajes de error.
- Estados de carga.
- Accesibilidad básica.
- Comportamiento ante acciones.

No se probarán detalles internos innecesarios.

---

# 20. Pruebas end-to-end

## Playwright

Playwright será utilizado para validar flujos completos.

### Flujos prioritarios

- Autenticación.
- Creación de cuenta.
- Registro de ingreso.
- Registro de gasto.
- Transferencia.
- Compra con tarjeta.
- Pago de tarjeta.
- Visualización del dashboard.

### Reglas

- Los flujos financieros principales deberán contar con cobertura end-to-end.
- Las pruebas deberán utilizar datos controlados.
- No deberán ejecutarse contra información personal real.
- Los escenarios deberán validar tanto el resultado visible como la persistencia esperada.

---

# 21. Calidad de código

## ESLint

ESLint será utilizado para detectar problemas de código y mantener reglas consistentes.

### Alcance

- TypeScript.
- React.
- Hooks.
- Imports.
- Buenas prácticas.
- Errores comunes.

## Prettier

Prettier será utilizado para aplicar un formato uniforme.

### Decisión

Las preferencias de formato no deberán discutirse manualmente durante revisiones.

El formateador será la fuente de verdad.

---

# 22. Administrador de paquetes

## pnpm

pnpm será utilizado como administrador de paquetes.

### Motivos

- Instalaciones eficientes.
- Buen manejo del espacio.
- Archivos de bloqueo deterministas.
- Compatibilidad con Next.js y Vercel.
- Preparación para una futura estructura de workspace si fuera necesaria.

### Reglas

- Se deberá conservar `pnpm-lock.yaml`.
- No deberán mezclarse administradores de paquetes.
- Las dependencias deberán agregarse únicamente cuando resuelvan una necesidad concreta.
- Las actualizaciones mayores deberán revisarse antes de aplicarse.

---

# 23. Control de versiones

## GitHub

GitHub será el repositorio oficial del proyecto.

### Uso previsto

- Código fuente.
- Documentación.
- Issues.
- Pull requests.
- Historial.
- Automatizaciones.
- Releases.
- Integración con Vercel.
- Contexto para Codex.

### Estrategia inicial

El proyecto podrá trabajar con una estrategia simple:

- `main`: versión estable.
- Ramas cortas por funcionalidad.
- Pull requests para integrar cambios importantes.

Para cambios pequeños realizados por un único desarrollador podrá utilizarse integración directa, siempre que se mantengan pruebas y trazabilidad.

---

# 24. Integración continua

## GitHub Actions

GitHub Actions ejecutará las validaciones automáticas.

### Pipeline inicial

Cada pull request deberá ejecutar:

1. Instalación de dependencias.
2. Revisión de formato.
3. Lint.
4. Verificación de tipos.
5. Pruebas unitarias.
6. Build.

Las pruebas end-to-end podrán incorporarse cuando exista un entorno estable para ejecutarlas.

---

# 25. Hosting y despliegue

## Vercel

Vercel será la plataforma de despliegue.

### Responsabilidades

- Hosting.
- Builds.
- Despliegues automáticos.
- Preview deployments.
- Funciones serverless.
- Distribución global.
- Administración de variables de entorno.
- Dominio y certificados.

### Flujo

```text
GitHub
   ↓
Pull Request o Push
   ↓
Vercel Build
   ↓
Preview o Production Deployment
```

### Reglas

- Producción deberá desplegarse desde `main`.
- Las variables sensibles no deberán almacenarse en Git.
- Los previews no deberán utilizar datos personales reales.
- El build deberá fallar ante errores de tipos o pruebas críticas.
- La aplicación deberá mantenerse compatible con el modelo de ejecución de Vercel.

---

# 26. Observabilidad

Durante el MVP se utilizarán herramientas básicas.

### Capacidades iniciales

- Registros de Vercel.
- Registros estructurados del servidor.
- Errores controlados.
- Identificadores de correlación cuando sean necesarios.
- Métricas básicas de despliegue.

### Evolución futura

Podrán incorporarse herramientas especializadas como:

- Sentry.
- OpenTelemetry.
- Plataformas de métricas.
- Auditoría avanzada.

Estas herramientas solo se agregarán cuando el volumen o criticidad del sistema lo justifique.

---

# 27. Manejo de errores

La aplicación deberá diferenciar entre:

- Errores de validación.
- Errores del dominio.
- Errores de autenticación.
- Errores de autorización.
- Recursos no encontrados.
- Conflictos.
- Errores de infraestructura.
- Errores inesperados.

Los errores técnicos no deberán mostrarse directamente al usuario.

Los detalles necesarios para diagnóstico deberán registrarse exclusivamente del lado servidor.

---

# 28. Seguridad

La seguridad deberá considerarse desde el inicio.

### Reglas mínimas

- Validar todas las entradas.
- No exponer secretos.
- Ejecutar operaciones sensibles del lado servidor.
- Aislar información por usuario.
- Utilizar HTTPS.
- Aplicar políticas de mínimo privilegio.
- Evitar registrar información financiera sensible en logs.
- Proteger archivos privados.
- Revisar dependencias.
- Validar autorización en cada caso de uso.

La autenticación no sustituye a la autorización.

---

# 29. Fechas, zonas horarias y periodos

Las fechas de registro técnico deberán manejarse de forma consistente.

### Reglas

- Los timestamps persistidos deberán utilizar UTC.
- La zona horaria del usuario deberá utilizarse para presentar información y determinar periodos financieros.
- Una transacción deberá distinguir entre fecha de operación y fecha de registro.
- Los cierres mensuales deberán calcularse utilizando la zona horaria configurada.
- Las fechas sin hora deberán modelarse como fechas, no como timestamps arbitrarios.

---

# 30. Monedas y montos

El dominio financiero deberá manejar montos de forma exacta.

### Reglas

- No utilizar `number` como representación definitiva para operaciones monetarias críticas sin una estrategia explícita.
- PostgreSQL deberá utilizar tipos decimales exactos.
- Los valores deberán estar acompañados por su moneda.
- Cada cuenta deberá tener una única moneda.
- La conversión entre monedas requerirá un tipo de cambio y una fecha.
- El MVP priorizará una moneda base por usuario.
- La presentación monetaria deberá respetar la configuración regional.

La estrategia técnica definitiva para objetos monetarios se documentará en `database.md` y, si es necesario, mediante un ADR.

---

# 31. Arquitectura de alto nivel

```text
┌─────────────────────────────────────────────┐
│                 Next.js                     │
│                                             │
│  Presentation                              │
│  ├── Pages                                 │
│  ├── Components                            │
│  ├── Forms                                 │
│  └── Route Handlers                        │
│                                             │
│  Application                               │
│  ├── Use Cases                             │
│  ├── Commands                              │
│  ├── Queries                               │
│  └── DTOs                                  │
│                                             │
│  Domain                                    │
│  ├── Money                                 │
│  ├── Planning                              │
│  ├── Wealth                                │
│  └── Insights                              │
│                                             │
│  Infrastructure                            │
│  ├── Drizzle                               │
│  ├── Supabase                              │
│  ├── Repositories                          │
│  └── External Services                     │
└──────────────────────┬──────────────────────┘
                       │
                       ▼
              Supabase PostgreSQL
```

La separación física detallada se definirá en:

```text
docs/02-architecture/folder-structure.md
```

---

# 32. Tecnologías descartadas inicialmente

## Java y Spring Boot

No serán utilizados para este proyecto.

El objetivo es salir del stack habitual del desarrollador y aprovechar una arquitectura full-stack TypeScript desplegable en Vercel.

## Microservicios

No serán utilizados durante las fases iniciales.

Incrementarían la complejidad operativa sin aportar valor para el alcance actual.

## Docker como requisito de producción

No será necesario para desplegar en Vercel.

Podrá utilizarse localmente si alguna herramienta futura lo requiere, pero no será una dependencia central.

## Redux

No se incorporará sin una necesidad concreta de estado global complejo.

## GraphQL

No será utilizado inicialmente.

Los casos de uso podrán resolverse mediante Server Actions, Route Handlers y servicios de aplicación.

## MongoDB

No será utilizada.

El dominio financiero requiere relaciones, restricciones e integridad transaccional que encajan mejor con PostgreSQL.

## Firebase

No será utilizada como plataforma principal.

Supabase y PostgreSQL se alinean mejor con el modelo relacional del dominio.

---

# 33. Estrategia de versiones

Las versiones exactas de las dependencias deberán definirse al inicializar el proyecto.

### Reglas

- Utilizar versiones estables.
- Evitar versiones experimentales en el núcleo financiero.
- Mantener el archivo de bloqueo.
- Revisar cambios incompatibles.
- Actualizar dependencias de manera periódica y controlada.
- No fijar versiones en este documento cuando puedan quedar obsoletas rápidamente.

Las versiones instaladas serán visibles en `package.json` y `pnpm-lock.yaml`.

---

# 34. Criterios para incorporar una nueva tecnología

Antes de agregar una dependencia o servicio deberá responderse:

1. ¿Qué problema concreto resuelve?
2. ¿Puede resolverse razonablemente con el stack actual?
3. ¿Cuál será su costo de mantenimiento?
4. ¿Es compatible con Vercel?
5. ¿Afecta la capa gratuita?
6. ¿Introduce dependencia fuerte con un proveedor?
7. ¿Tiene soporte y comunidad suficientes?
8. ¿Cómo se probará?
9. ¿Cómo se eliminaría o reemplazaría?
10. ¿Requiere un ADR?

No se agregarán tecnologías únicamente por popularidad.

---

# 35. Decisiones principales

## TS-001

TypeScript será utilizado en todo el sistema.

## TS-002

Next.js será el framework full-stack.

## TS-003

La aplicación se desplegará en Vercel.

## TS-004

Supabase proporcionará PostgreSQL, autenticación y almacenamiento.

## TS-005

Drizzle será el ORM.

## TS-006

La aplicación será un monolito modular.

## TS-007

La lógica financiera deberá permanecer separada de la interfaz y de la infraestructura.

## TS-008

El stack deberá funcionar inicialmente dentro de capas gratuitas o de muy bajo costo.

## TS-009

No se incorporarán herramientas adicionales sin una necesidad demostrable.

## TS-010

Las versiones técnicas específicas se mantendrán en los archivos de configuración del proyecto, no en esta definición arquitectónica.

---

# 36. Riesgos conocidos

## Dependencia de proveedores

La aplicación dependerá inicialmente de Vercel y Supabase.

La arquitectura deberá mantener separada la lógica del dominio para facilitar una migración futura.

## Límites de capas gratuitas

El proyecto podrá superar límites de almacenamiento, ejecución o transferencia si aumenta su uso.

Deberán monitorearse los consumos.

## Complejidad full-stack en un solo framework

Next.js puede facilitar que las capas se mezclen.

La estructura modular y las reglas de importación deberán proteger los límites arquitectónicos.

## Funciones serverless

Las ejecuciones serverless tienen restricciones.

Los procesos pesados, importaciones extensas o análisis avanzados deberán diseñarse considerando esas limitaciones.

## Manejo monetario

JavaScript no proporciona por sí solo una representación monetaria perfecta.

La estrategia de precisión deberá resolverse explícitamente antes de implementar cálculos críticos.

---

# 37. Impacto en el producto

El stack seleccionado permite construir y desplegar **Mis Finanzas** sin administrar servidores, manteniendo frontend, backend y documentación dentro de un único repositorio.

La combinación de Next.js, TypeScript, Supabase, PostgreSQL, Drizzle y Vercel proporciona una base adecuada para:

- Construir rápidamente el MVP.
- Mantener consistencia entre frontend y backend.
- Proteger la información financiera.
- Implementar el dominio como un monolito modular.
- Desplegar cambios automáticamente.
- Trabajar con una infraestructura de bajo costo.
- Evolucionar hacia capacidades de análisis, automatización e inteligencia artificial.

Toda implementación futura deberá respetar los límites del dominio y evitar que las facilidades del framework sustituyan una arquitectura clara.

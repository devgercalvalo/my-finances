// Stub usado únicamente en pruebas (Vitest).
//
// El paquete real `server-only` lanza al importarse, salvo que el bundler
// resuelva su condición de exports `react-server` (lo que Next.js hace en
// producción/dev, pero Vitest no). Aquí no hay riesgo real de fuga hacia un
// bundle de navegador — todo corre en Node — así que se neutraliza vía
// alias en vitest.config.mts en vez de tocar el paquete real.
export {};

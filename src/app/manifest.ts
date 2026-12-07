import type { MetadataRoute } from "next";

/**
 * Manifiesto de la PWA (ADR-003): permite instalar Mis Finanzas en la
 * pantalla de inicio y abrirla a pantalla completa, sin barra del navegador.
 * Colores tomados de docs/05-ui/design-system.md (primary / background).
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Mis Finanzas",
    short_name: "Finanzas",
    description:
      "Entiende tu situación financiera y toma mejores decisiones sobre tu dinero.",
    lang: "es-MX",
    start_url: "/dashboard",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#0a0a0a",
    theme_color: "#17403a",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      {
        src: "/icons/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}

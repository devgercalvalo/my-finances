import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Genera .next/standalone (servidor Node autocontenido) para desplegar en
  // la Raspberry Pi sin instalar dependencias ni compilar allá
  // (deploy/raspberry-pi/README.md).
  output: "standalone",
  // Service worker de notificaciones push (ADR-003): nunca en caché, para que
  // el navegador tome siempre la versión vigente, y limitado a scripts propios.
  async headers() {
    return [
      {
        source: "/sw.js",
        headers: [
          { key: "Content-Type", value: "application/javascript; charset=utf-8" },
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          {
            key: "Content-Security-Policy",
            value: "default-src 'self'; script-src 'self'",
          },
        ],
      },
    ];
  },
};

export default nextConfig;

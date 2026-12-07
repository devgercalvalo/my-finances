import type { Metadata, Viewport } from "next";
import { Fraunces, Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Serif de títulos y cifras protagonistas (design-system.md, 5). Fuente
// variable: el eje "opsz" ajusta el trazo al tamaño (más fino en grande).
const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  axes: ["opsz"],
});

export const metadata: Metadata = {
  title: "Mis Finanzas",
  description:
    "Entiende tu situación financiera y toma mejores decisiones sobre tu dinero.",
  // PWA en iOS (ADR-003): al agregarla a la pantalla de inicio abre a
  // pantalla completa, con este nombre bajo el ícono (apple-icon.png).
  appleWebApp: {
    capable: true,
    title: "Finanzas",
    statusBarStyle: "default",
  },
};

// Color de la barra del sistema/navegador según el modo claro u oscuro,
// igual al fondo de la app (globals.css, --color-background).
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f3eee3" },
    { media: "(prefers-color-scheme: dark)", color: "#15130f" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${geistSans.variable} ${geistMono.variable} ${fraunces.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}

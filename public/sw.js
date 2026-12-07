/*
 * Service worker de Mis Finanzas — SOLO notificaciones push (ADR-003).
 *
 * A propósito no tiene listener `fetch` ni usa Cache Storage: los datos
 * financieros siempre vienen del servidor en tiempo real y nunca se guardan
 * en el dispositivo. Formato del push (ver push-subscriptions.ts):
 *   { "title": "...", "body": "...", "url": "/accounts/…", "tag": "…" }
 */

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("push", (event) => {
  let data;
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = { title: event.data ? event.data.text() : "Mis Finanzas" };
  }

  const scope = self.registration.scope;
  event.waitUntil(
    self.registration.showNotification(data.title || "Mis Finanzas", {
      body: data.body || "",
      icon: "/icons/icon-192.png",
      badge: "/icons/icon-192.png",
      tag: data.tag,
      data: { url: new URL(data.url || "/dashboard", scope).href },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const targetUrl = event.notification.data?.url || self.registration.scope;
  const scope = self.registration.scope;

  event.waitUntil(
    (async () => {
      const windows = await self.clients.matchAll({
        type: "window",
        includeUncontrolled: true,
      });
      const appWindow = windows.find((client) => client.url.startsWith(scope));
      if (appWindow) {
        await appWindow.focus();
        return appWindow.navigate(targetUrl);
      }
      return self.clients.openWindow(targetUrl);
    })(),
  );
});

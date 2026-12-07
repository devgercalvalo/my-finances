"use client";

import { useEffect, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { sendTestPushAction, subscribePushAction } from "../actions/push-actions";

type Status = "loading" | "unsupported" | "denied" | "off" | "on";

/**
 * Activa las notificaciones push en ESTE dispositivo (ADR-003). En iOS solo
 * funciona con la app instalada en la pantalla de inicio (16.4+) y el
 * permiso debe pedirse tras un toque: por eso es un botón, nunca automático.
 * Sin `publicKey` (VAPID no configurado) solo informa.
 */
export function PushNotificationsCard({ publicKey }: { publicKey: string | null }) {
  const [status, setStatus] = useState<Status>("loading");
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const next = await detectStatus();
      if (cancelled) return;
      setStatus(next);
      // Reenvía la suscripción existente: el servidor hace upsert y así
      // recupera dispositivos si se borraron o cambiaron sus claves.
      if (next === "on") {
        const subscription = await currentSubscription();
        if (subscription) await subscribePushAction(subscription.toJSON());
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  function activate() {
    if (!publicKey) return;
    setMessage(null);
    startTransition(async () => {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        setStatus(permission === "denied" ? "denied" : "off");
        return;
      }
      const registration = await navigator.serviceWorker.register("/sw.js");
      await navigator.serviceWorker.ready;
      const subscription =
        (await registration.pushManager.getSubscription()) ??
        (await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: base64UrlToUint8Array(publicKey),
        }));
      const result = await subscribePushAction(subscription.toJSON());
      setStatus(result.ok ? "on" : "off");
      if (!result.ok)
        setMessage("No pudimos registrar este dispositivo. Intenta de nuevo.");
    });
  }

  function sendTest() {
    setMessage(null);
    startTransition(async () => {
      const { delivered } = await sendTestPushAction();
      setMessage(
        delivered > 0
          ? "Notificación de prueba enviada."
          : "No se pudo enviar. Desactiva y vuelve a activar las notificaciones.",
      );
    });
  }

  return (
    <Card className="flex flex-col gap-3">
      <h2 className="text-sm font-medium text-(--color-text-secondary)">
        Notificaciones en este dispositivo
      </h2>

      {!publicKey ? (
        <p className="text-sm text-(--color-text-secondary)">
          Las notificaciones no están configuradas en el servidor.
        </p>
      ) : status === "loading" ? null : status === "unsupported" ? (
        <p className="text-sm text-(--color-text-secondary)">
          Este navegador no admite notificaciones. En iPhone, abre Mis Finanzas desde el
          ícono de tu pantalla de inicio (Compartir → Agregar a pantalla de inicio) y
          activa las notificaciones desde ahí.
        </p>
      ) : status === "denied" ? (
        <p className="text-sm text-(--color-text-secondary)">
          Bloqueaste las notificaciones. Actívalas en los ajustes del teléfono para Mis
          Finanzas y vuelve a esta pantalla.
        </p>
      ) : status === "off" ? (
        <Button onClick={activate} pending={isPending} className="self-start">
          Activar notificaciones
        </Button>
      ) : (
        <>
          <p className="text-sm text-(--color-positive)">
            Activadas en este dispositivo.
          </p>
          <Button
            variant="secondary"
            size="sm"
            onClick={sendTest}
            pending={isPending}
            className="self-start"
          >
            Enviar notificación de prueba
          </Button>
        </>
      )}

      {message && <p className="text-sm text-(--color-text-secondary)">{message}</p>}
    </Card>
  );
}

async function detectStatus(): Promise<Status> {
  if (
    !("serviceWorker" in navigator) ||
    !("PushManager" in window) ||
    !("Notification" in window)
  ) {
    return "unsupported";
  }
  if (Notification.permission === "denied") return "denied";
  if (Notification.permission !== "granted") return "off";
  return (await currentSubscription()) ? "on" : "off";
}

async function currentSubscription(): Promise<PushSubscription | null> {
  const registration = await navigator.serviceWorker.getRegistration("/");
  return (await registration?.pushManager.getSubscription()) ?? null;
}

function base64UrlToUint8Array(value: string): Uint8Array<ArrayBuffer> {
  const padded = (value + "=".repeat((4 - (value.length % 4)) % 4))
    .replace(/-/g, "+")
    .replace(/_/g, "/");
  const raw = atob(padded);
  const bytes = new Uint8Array(new ArrayBuffer(raw.length));
  for (let i = 0; i < raw.length; i += 1) bytes[i] = raw.charCodeAt(i);
  return bytes;
}

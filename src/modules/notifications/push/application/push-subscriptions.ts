import "server-only";
import { eq } from "drizzle-orm";
import webpush, { WebPushError } from "web-push";
import { db } from "@/infrastructure/database/client";
import { pushSubscriptions } from "@/infrastructure/database/schema";
import { getPushConfig } from "./push-config";

export type PushSubscriptionInput = {
  endpoint: string;
  p256dh: string;
  auth: string;
};

/** Contenido que entiende `public/sw.js`. */
export type PushPayload = {
  title: string;
  body: string;
  /** Ruta de la app que se abre al tocar la notificación. */
  url?: string;
  /** Notificaciones con el mismo tag se reemplazan entre sí. */
  tag?: string;
};

/**
 * Registra (o actualiza) el dispositivo del usuario. Upsert por `endpoint`:
 * el navegador vuelve a enviar la misma suscripción en cada visita.
 */
export async function savePushSubscription(
  userId: string,
  input: PushSubscriptionInput,
): Promise<void> {
  await db
    .insert(pushSubscriptions)
    .values({ userId, ...input })
    .onConflictDoUpdate({
      target: pushSubscriptions.endpoint,
      set: { userId, p256dh: input.p256dh, auth: input.auth, updatedAt: new Date() },
    });
}

/** Usuarios con al menos un dispositivo suscrito. */
export async function listUsersWithPushSubscriptions(): Promise<string[]> {
  const rows = await db
    .selectDistinct({ userId: pushSubscriptions.userId })
    .from(pushSubscriptions);
  return rows.map((row) => row.userId);
}

/**
 * Envía la notificación a todos los dispositivos del usuario. Las
 * suscripciones que el servicio de push reporta como vencidas (404/410) se
 * borran. Devuelve cuántos dispositivos la recibieron.
 */
export async function sendPushToUser(
  userId: string,
  payload: PushPayload,
): Promise<number> {
  if (!getPushConfig()) return 0;

  const subscriptions = await db
    .select()
    .from(pushSubscriptions)
    .where(eq(pushSubscriptions.userId, userId));

  let delivered = 0;
  for (const subscription of subscriptions) {
    try {
      await webpush.sendNotification(
        {
          endpoint: subscription.endpoint,
          keys: { p256dh: subscription.p256dh, auth: subscription.auth },
        },
        JSON.stringify(payload),
        { TTL: 60 * 60 * 12 },
      );
      delivered += 1;
    } catch (error) {
      if (
        error instanceof WebPushError &&
        (error.statusCode === 404 || error.statusCode === 410)
      ) {
        await db
          .delete(pushSubscriptions)
          .where(eq(pushSubscriptions.subscriptionId, subscription.subscriptionId));
      } else {
        console.error("No se pudo enviar la notificación push:", error);
      }
    }
  }
  return delivered;
}

import { index, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { authUsers } from "../auth-users-ref";

/**
 * push_subscriptions
 *
 * Un dispositivo/navegador donde el usuario activó las notificaciones push
 * (Web Push estándar, docs/03-features/credit-card-reminders.md). `endpoint`
 * es la URL del servicio de push (Apple, Google, Mozilla) y es única: si el
 * mismo dispositivo se vuelve a suscribir, se actualiza la fila (upsert).
 * `p256dh`/`auth` son las claves públicas del dispositivo para cifrar el
 * contenido; no son secretas del servidor.
 *
 * No es información financiera: se borra en cascada con el usuario.
 */
export const pushSubscriptions = pgTable(
  "push_subscriptions",
  {
    subscriptionId: uuid("subscription_id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => authUsers.id, { onDelete: "cascade" }),
    endpoint: text("endpoint").notNull().unique(),
    p256dh: text("p256dh").notNull(),
    auth: text("auth").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("idx_push_subscriptions_user").on(table.userId)],
);

export type PushSubscriptionRow = typeof pushSubscriptions.$inferSelect;

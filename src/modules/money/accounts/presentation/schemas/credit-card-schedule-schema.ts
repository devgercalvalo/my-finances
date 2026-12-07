import { z } from "zod";

const cardDay = z
  .string()
  .trim()
  .refine((value) => value === "" || /^\d{1,2}$/.test(value), "Usa un número de día.")
  .transform((value) => (value === "" ? null : Number(value)))
  .refine(
    (day) => day === null || (day >= 1 && day <= 31),
    "El día debe estar entre 1 y 31.",
  );

/**
 * Día de corte y día límite de pago (RN-CCR-001/002). Se capturan los dos o
 * ninguno: dejar ambos vacíos desactiva los recordatorios de esa tarjeta.
 */
export const creditCardScheduleSchema = z
  .object({ statementDay: cardDay, paymentDueDay: cardDay })
  .refine(
    ({ statementDay, paymentDueDay }) =>
      (statementDay === null) === (paymentDueDay === null),
    "Captura el día de corte y el de pago, o deja los dos vacíos.",
  );

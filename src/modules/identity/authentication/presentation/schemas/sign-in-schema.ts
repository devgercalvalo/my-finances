import { z } from "zod";

export const signInSchema = z.object({
  email: z.string().trim().min(1, "El correo es obligatorio.").email("Correo inválido."),
  password: z.string().min(1, "La contraseña es obligatoria."),
});

export type SignInFormValues = z.infer<typeof signInSchema>;

import { config } from "dotenv";

// Vitest no carga .env.local automáticamente como sí lo hace Next.js.
// Las pruebas de integración (por ejemplo, contra la base local de
// Supabase) dependen de estas variables.
config({ path: ".env.local" });

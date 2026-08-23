import { NextResponse } from "next/server";

/**
 * Health check simple para verificar que el despliegue en Vercel responde.
 * No consulta la base de datos ni requiere autenticación.
 */
export function GET() {
  return NextResponse.json({ status: "ok" });
}

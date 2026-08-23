import { NextResponse, type NextRequest } from "next/server";
import { requireAuthenticatedUser } from "@/infrastructure/auth/current-user";
import { exportTransactionsCsv } from "@/modules/insights/reports";
import { currentPeriod, periodToDateRange } from "@/shared/dates/month-period";

/**
 * `GET /api/reports/transactions.csv` (docs/04-api/reports.md, sección 4).
 *
 * Nota: los docs describen el contrato bajo `/api/v1/...`, pero ningún
 * módulo de este proyecto implementa ese prefijo (ver `/api/health`,
 * `/api/auth/callback`) — la exportación a CSV es la única funcionalidad
 * que, por necesitar una respuesta HTTP cruda con
 * `Content-Disposition: attachment`, no puede resolverse con un Server
 * Component/Action como el resto de la app; se implementa aquí siguiendo
 * la convención de ruta ya establecida en el proyecto, sin el prefijo.
 * `src/proxy.ts` ya protege esta ruta (RN-AUTH-004): sin sesión, redirige
 * a /login antes de llegar aquí.
 */
export async function GET(request: NextRequest) {
  const user = await requireAuthenticatedUser();
  const params = request.nextUrl.searchParams;

  const defaultRange = periodToDateRange(currentPeriod());
  const from = params.get("from") || defaultRange.from;
  const to = params.get("to") || defaultRange.to;

  const result = await exportTransactionsCsv(user.userId, {
    from,
    to,
    accountId: params.get("accountId") || undefined,
    categoryId: params.get("categoryId") || undefined,
    transactionType: params.get("transactionType") || undefined,
  });

  if (!result.ok) {
    return NextResponse.json(
      { error: { code: result.error.code, message: result.error.message } },
      { status: 400 },
    );
  }

  return new NextResponse(result.value, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="mis-finanzas-${from}_${to}.csv"`,
    },
  });
}

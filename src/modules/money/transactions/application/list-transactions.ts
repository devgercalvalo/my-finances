import { and, desc, eq, gte, ilike, lte, sql } from "drizzle-orm";
import { db } from "@/infrastructure/database/client";
import {
  financialCategories,
  financialMovements,
  financialTransactions,
} from "@/infrastructure/database/schema";
import {
  loadMovementsByTransaction,
  type TransactionMovementItem,
} from "./support/load-movements";

export type ListTransactionsFilters = {
  from?: string;
  to?: string;
  accountId?: string;
  categoryId?: string;
  transactionType?: string;
  status?: string;
  search?: string;
};

export type ListTransactionsPagination = {
  page?: number;
  pageSize?: number;
};

export type TransactionListItem = {
  transactionId: string;
  transactionType: string;
  description: string;
  categoryId: string | null;
  categoryName: string | null;
  operationDate: string;
  status: string;
  movements: TransactionMovementItem[];
};

export type PaginatedTransactions = {
  data: TransactionListItem[];
  page: number;
  pageSize: number;
  totalItems: number;
};

const DEFAULT_PAGE_SIZE = 25;
const MAX_PAGE_SIZE = 100;

/**
 * Lista el historial de transacciones del usuario, paginado y filtrable
 * (docs/03-features/transactions.md, secciones 15-18; CA-TXN-008).
 *
 * Orden por defecto: operation_date DESC, created_at DESC (sección 15).
 */
export async function listTransactions(
  userId: string,
  filters: ListTransactionsFilters = {},
  pagination: ListTransactionsPagination = {},
): Promise<PaginatedTransactions> {
  const page = Math.max(1, pagination.page ?? 1);
  const pageSize = Math.max(
    1,
    Math.min(pagination.pageSize ?? DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE),
  );

  const conditions = [eq(financialTransactions.userId, userId)];

  if (filters.from) {
    conditions.push(gte(financialTransactions.operationDate, filters.from));
  }
  if (filters.to) {
    conditions.push(lte(financialTransactions.operationDate, filters.to));
  }
  if (filters.categoryId) {
    conditions.push(eq(financialTransactions.categoryId, filters.categoryId));
  }
  if (filters.transactionType) {
    conditions.push(eq(financialTransactions.transactionType, filters.transactionType));
  }
  if (filters.status) {
    conditions.push(eq(financialTransactions.status, filters.status));
  }
  if (filters.search) {
    conditions.push(ilike(financialTransactions.description, `%${filters.search}%`));
  }
  if (filters.accountId) {
    conditions.push(
      sql`exists (
        select 1 from ${financialMovements}
        where ${financialMovements.transactionId} = ${financialTransactions.transactionId}
        and ${financialMovements.accountId} = ${filters.accountId}
      )`,
    );
  }

  const whereClause = and(...conditions);

  const [{ count }] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(financialTransactions)
    .where(whereClause);

  const rows = await db
    .select({
      transactionId: financialTransactions.transactionId,
      transactionType: financialTransactions.transactionType,
      description: financialTransactions.description,
      categoryId: financialTransactions.categoryId,
      categoryName: financialCategories.name,
      operationDate: financialTransactions.operationDate,
      status: financialTransactions.status,
    })
    .from(financialTransactions)
    .leftJoin(
      financialCategories,
      eq(financialCategories.categoryId, financialTransactions.categoryId),
    )
    .where(whereClause)
    .orderBy(
      desc(financialTransactions.operationDate),
      desc(financialTransactions.createdAt),
    )
    .limit(pageSize)
    .offset((page - 1) * pageSize);

  const movementsByTransaction = await loadMovementsByTransaction(
    rows.map((row) => row.transactionId),
  );

  return {
    data: rows.map((row) => ({
      ...row,
      movements: movementsByTransaction.get(row.transactionId) ?? [],
    })),
    page,
    pageSize,
    totalItems: count,
  };
}

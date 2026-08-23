import { suggestCategory } from "@/modules/automation/categorization-rules";
import { listAccounts } from "@/modules/money/accounts";
import { listCategories, type CategoryTreeNode } from "@/modules/money/categories";
import { registerExpense, registerIncome } from "@/modules/money/transactions";
import { parseCsv } from "./parse-csv";

/** RN-IMP-001: mismo encabezado que exporta Reports (docs/04-api/reports.md, sección 4). */
const EXPECTED_HEADER =
  "operation_date,description,category,account,type,amount,currency";
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const IMPORTABLE_TYPES = new Set(["INCOME", "EXPENSE"]);

export type ImportSkippedRow = {
  rowNumber: number;
  reason: string;
};

export type ImportTransactionsCsvResult =
  | { ok: true; importedCount: number; skipped: ImportSkippedRow[] }
  | { ok: false; error: "INVALID_HEADER" | "EMPTY_FILE" };

/**
 * Importa transacciones desde un CSV con el formato de Reports
 * (docs/03-features/csv-import.md). Cada fila válida se registra
 * mediante `registerIncome`/`registerExpense` (RN-IMP-004) — nunca
 * escribe directamente en las tablas de Money.
 */
export async function importTransactionsCsv(
  userId: string,
  csvText: string,
): Promise<ImportTransactionsCsvResult> {
  const rows = parseCsv(csvText);
  if (rows.length === 0) {
    return { ok: false, error: "EMPTY_FILE" };
  }

  const header = rows[0]?.join(",");
  if (header !== EXPECTED_HEADER) {
    return { ok: false, error: "INVALID_HEADER" };
  }

  const dataRows = rows.slice(1);
  const [accounts, incomeCategories, expenseCategories] = await Promise.all([
    listAccounts(userId, { status: "ACTIVE" }),
    listCategories(userId, { status: "ACTIVE", categoryType: "INCOME" }),
    listCategories(userId, { status: "ACTIVE", categoryType: "EXPENSE" }),
  ]);

  const accountsByName = indexByName(accounts, (account) => account.name);
  const incomeCategoriesByName = indexCategoriesByName(incomeCategories);
  const expenseCategoriesByName = indexCategoriesByName(expenseCategories);

  const today = new Date().toISOString().slice(0, 10);
  const skipped: ImportSkippedRow[] = [];
  let importedCount = 0;

  for (const [index, cells] of dataRows.entries()) {
    // +2: la fila 1 es el encabezado, y las filas para el usuario son 1-based.
    const rowNumber = index + 2;
    const [
      operationDate,
      description,
      categoryName,
      accountName,
      type,
      amount,
      currency,
    ] = cells;

    if (!IMPORTABLE_TYPES.has(type ?? "")) {
      skipped.push({ rowNumber, reason: `tipo "${type ?? ""}" no soportado.` });
      continue;
    }
    if (!operationDate || !DATE_PATTERN.test(operationDate)) {
      skipped.push({ rowNumber, reason: `fecha inválida ("${operationDate ?? ""}").` });
      continue;
    }
    if (!amount || Number.isNaN(Number(amount))) {
      skipped.push({ rowNumber, reason: `monto inválido ("${amount ?? ""}").` });
      continue;
    }
    const account = accountsByName.get(normalizeName(accountName ?? ""));
    if (!account) {
      skipped.push({ rowNumber, reason: `cuenta "${accountName ?? ""}" no encontrada.` });
      continue;
    }
    if (account.currencyCode !== currency) {
      skipped.push({
        rowNumber,
        reason: `la moneda del archivo (${currency ?? ""}) no coincide con la de "${account.name}" (${account.currencyCode}).`,
      });
      continue;
    }

    let categoryId: string | null = null;
    if (categoryName && categoryName.trim() !== "") {
      const categoriesByName =
        type === "INCOME" ? incomeCategoriesByName : expenseCategoriesByName;
      const category = categoriesByName.get(normalizeName(categoryName));
      if (!category) {
        skipped.push({
          rowNumber,
          reason: `categoría "${categoryName}" no encontrada para transacciones de tipo ${type}.`,
        });
        continue;
      }
      categoryId = category.categoryId;
    } else {
      // RN-CAT-RULE-002: sin categoría en el archivo, se intenta sugerir
      // una con las reglas de categorización del usuario.
      categoryId = await suggestCategory(
        userId,
        description ?? "",
        type as "INCOME" | "EXPENSE",
      );
    }

    const notes = `Importado desde CSV el ${today}.`;
    const input = {
      accountId: account.accountId,
      amount: Math.abs(Number(amount)).toFixed(4),
      operationDate,
      description: description || "(sin descripción)",
      categoryId,
      notes,
    };

    const result =
      type === "INCOME"
        ? await registerIncome(userId, input)
        : await registerExpense(userId, input);

    if (!result.ok) {
      skipped.push({ rowNumber, reason: result.error.message });
      continue;
    }

    importedCount += 1;
  }

  return { ok: true, importedCount, skipped };
}

function normalizeName(value: string): string {
  return value.trim().toLowerCase();
}

function indexByName<T>(items: T[], nameOf: (item: T) => string): Map<string, T> {
  const map = new Map<string, T>();
  for (const item of items) {
    map.set(normalizeName(nameOf(item)), item);
  }
  return map;
}

/** Indexa raíces y subcategorías por igual — el CSV no distingue nivel. */
function indexCategoriesByName(
  tree: CategoryTreeNode[],
): Map<string, { categoryId: string }> {
  const map = new Map<string, { categoryId: string }>();
  for (const node of tree) {
    map.set(normalizeName(node.name), { categoryId: node.categoryId });
    for (const child of node.children) {
      map.set(normalizeName(child.name), { categoryId: child.categoryId });
    }
  }
  return map;
}

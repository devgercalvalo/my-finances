/**
 * Parser CSV mínimo (RFC 4180: campos entre comillas pueden contener
 * comas/saltos de línea/comillas dobladas), sin dependencia nueva —
 * simétrico al `csvEscape` que ya usa Reports para exportar
 * (src/modules/insights/reports/application/export-transactions-csv.ts).
 */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;

  const normalized = text.replace(/\r\n/g, "\n");
  let i = 0;

  while (i < normalized.length) {
    const char = normalized[i];

    if (inQuotes) {
      if (char === '"') {
        if (normalized[i + 1] === '"') {
          field += '"';
          i += 2;
          continue;
        }
        inQuotes = false;
        i += 1;
        continue;
      }
      field += char;
      i += 1;
      continue;
    }

    if (char === '"') {
      inQuotes = true;
      i += 1;
      continue;
    }
    if (char === ",") {
      row.push(field);
      field = "";
      i += 1;
      continue;
    }
    if (char === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
      i += 1;
      continue;
    }

    field += char;
    i += 1;
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  // Descarta líneas completamente vacías (por ejemplo, una línea en
  // blanco al final del archivo).
  return rows.filter((cells) => !(cells.length === 1 && cells[0] === ""));
}

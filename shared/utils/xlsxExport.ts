import * as XLSX from "xlsx";

/**
 * Build a dated .xlsx filename.
 * @param prefix File prefix (e.g. core-report)
 */
export function datedXlsxFilename(prefix: string): string {
  const now = new Date();
  const ts = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(
    now.getDate(),
  ).padStart(2, "0")}-${String(now.getHours()).padStart(2, "0")}${String(now.getMinutes()).padStart(2, "0")}`;
  return `${prefix}-${ts}.xlsx`;
}

/**
 * Download an array-of-arrays workbook as .xlsx.
 * @param filename Download filename
 * @param sheetName Worksheet name (trimmed to Excel's 31-char limit)
 * @param rows Header + data rows
 */
export function downloadXlsxAoa(
  filename: string,
  sheetName: string,
  rows: (string | number)[][],
): void {
  downloadXlsxSheets(filename, [{ name: sheetName, rows }]);
}

/**
 * Download a workbook with one sheet per table.
 * @param filename Download filename
 * @param sheets Named tables. Sheet names are trimmed to Excel's 31-character limit.
 */
export function downloadXlsxSheets(
  filename: string,
  sheets: { name: string; rows: (string | number)[][] }[],
): void {
  const wb = XLSX.utils.book_new();
  sheets.forEach((sheet) => {
    const ws = XLSX.utils.aoa_to_sheet(sheet.rows);
    XLSX.utils.book_append_sheet(wb, ws, sheet.name.slice(0, 31) || "Sheet");
  });
  XLSX.writeFile(wb, filename);
}

/**
 * Download an array of objects. Keys of the first row become the header.
 * @param filename Download filename
 * @param sheetName Worksheet name
 * @param rows Object rows
 */
export function downloadXlsxRecords(
  filename: string,
  sheetName: string,
  rows: Record<string, string | number | boolean | null | undefined>[],
): void {
  if (rows.length === 0) return;
  const headers = Object.keys(rows[0]);
  const body = rows.map((row) =>
    headers.map((key) => {
      const value = row[key];
      if (value == null) return "";
      if (typeof value === "boolean") return value ? "Yes" : "No";
      return value;
    }),
  );
  downloadXlsxAoa(filename, sheetName, [headers, ...body]);
}

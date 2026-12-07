import type { DailyProductionSummaryResponse } from "@/shared/services/productionService";
import { datedXlsxFilename, downloadXlsxAoa } from "@/shared/utils/xlsxExport";
import { formatDateHeader, getQualifiedRowLabel } from "./dailyProductionSummaryRows";

/**
 * Rounds a qty for export; future dates (null) export as an empty cell.
 * @param value Qty or null
 */
function exportQty(value: number | null | undefined): string | number {
  return value == null ? "" : Math.round(value);
}

/**
 * Downloads the Details × date daily production matrix as an .xlsx workbook.
 * Layout mirrors the on-screen table: one row per Details line, one column per IST date.
 * @param report Loaded report payload
 * @param filePrefix Download filename prefix, without the period suffix
 */
export function downloadDailyProductionSummaryCsv(
  report: DailyProductionSummaryResponse,
  filePrefix = "daily-production-summary"
): void {
  const { dates, rows, columnTotals, grandTotal, year, month } = report;

  const headers = ["Details", ...dates.map(formatDateHeader), "Total"];

  const body = rows.map((row) => [
    getQualifiedRowLabel(row),
    ...dates.map((date) => exportQty(row.values[date])),
    Math.round(row.total),
  ]);

  const totalsRow = [
    "Total",
    ...dates.map((date) => exportQty(columnTotals[date])),
    Math.round(grandTotal),
  ];

  downloadXlsxAoa(
    datedXlsxFilename(`${filePrefix}-${year}${String(month).padStart(2, "0")}`),
    "Daily production",
    [headers, ...body, totalsRow],
  );
}

import type { ArticlePositionMetrics, ArticlePositionRow } from "@/shared/services/productionService";
import { datedXlsxFilename, downloadXlsxAoa } from "@/shared/utils/xlsxExport";

/**
 * Downloads Article reports rows as an Excel workbook.
 * @param rows Current page or the full matching set
 * @param totals Filter-wide totals
 * @param vendorColumns Open vendor-PO columns, one company name each
 * @param scope Filename suffix
 */
export function downloadArticlePositionExcel(
  rows: ArticlePositionRow[],
  totals: ArticlePositionMetrics,
  vendorColumns: string[],
  scope: "page" | "full" = "full",
): void {
  const headers = [
    "Brand",
    "Vendor code / internal code",
    "Factory code",
    "Color",
    "Type",
    "Name",
    "Warehouse stock",
    "QC pending",
    "Production stock",
    "In transit",
    ...vendorColumns.map((vendor) => `Vendor PO pending — ${vendor}`),
    "Production orders",
    "Production order qty",
    "Total pipeline",
  ];

  /**
   * Numeric cells in header order so a row and the totals footer stay aligned.
   * @param metrics Row or totals
   */
  const metricCells = (metrics: ArticlePositionMetrics): number[] => [
    metrics.warehouseStock,
    metrics.qcPending,
    metrics.productionStock,
    metrics.inTransit,
    ...vendorColumns.map((vendor) => metrics.vendorPending?.[vendor] ?? 0),
    metrics.orderCount,
    metrics.orderPlannedQty,
    metrics.pipeline,
  ];

  const body: (string | number)[][] = rows.map((row) => [
    row.brand,
    row.vendorCode,
    row.factoryCode,
    row.color,
    row.type,
    row.design,
    ...metricCells(row),
  ]);

  body.push(["TOTAL (all matching)", "", "", "", "", "", ...metricCells(totals)]);
  downloadXlsxAoa(datedXlsxFilename(`article-position-${scope}`), "Article reports", [headers, ...body]);
}

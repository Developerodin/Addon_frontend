import type { YarnIssuePendingSummary } from "@/shared/services/machineOrderAssignmentService";
import { datedXlsxFilename, downloadXlsxSheets } from "@/shared/utils/xlsxExport";

/**
 * Grams stored on the summary, written as kg so Excel can sum the column.
 * @param grams Mass in grams
 */
function kg(grams: number): number {
  return Math.round((grams / 1000) * 100) / 100;
}

/**
 * Downloads the yarn-demand summary: one sheet per yarn, one sheet per order line.
 * @param data Loaded pending-issue summary
 */
export function downloadYarnDemandExcel(data: YarnIssuePendingSummary): void {
  const byYarn: (string | number)[][] = [
    ["Yarn", "Type", "Outstanding (kg)", "Required (kg)", "Issued (kg)", "ST stock (kg)", "ST cones", "Short on ST"],
    ...data.byYarn.map((row) => [
      row.yarnName,
      row.yarnType || "",
      kg(row.totalOutstandingGrams),
      kg(row.totalRequiredGrams),
      kg(row.totalIssuedGrams),
      kg(row.shortTermNetGrams ?? 0),
      row.shortTermConeCount,
      row.totalOutstandingGrams > (row.shortTermNetGrams ?? 0) + 1 ? "Yes" : "No",
    ]),
  ];

  const byOrder: (string | number)[][] = [
    ["Order", "Article", "Yarn", "Outstanding (kg)", "Required (kg)", "Issued (kg)"],
    ...data.byOrder.flatMap((order) =>
      order.lines.map((line) => [
        order.orderNumber || order.orderId,
        line.articleNumber,
        line.yarnName,
        kg(line.outstandingGrams),
        kg(line.requiredGrams),
        kg(line.issuedGrams),
      ]),
    ),
  ];

  const skipped: (string | number)[][] = [
    ["Order", "Article", "Reason"],
    ...data.skippedArticles.map((row) => [row.orderNumber, row.articleNumber, row.reason]),
  ];

  downloadXlsxSheets(datedXlsxFilename("yarn-demand"), [
    { name: "By yarn", rows: byYarn },
    { name: "By order", rows: byOrder },
    { name: "Skipped", rows: skipped },
  ]);
}

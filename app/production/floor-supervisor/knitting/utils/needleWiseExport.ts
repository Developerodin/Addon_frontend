import { datedXlsxFilename, downloadXlsxAoa } from "@/shared/utils/xlsxExport";
import type { NeedleWiseReport } from "./needleWiseProduction";

/**
 * Downloads the needle-wise planning table, including the totals row.
 * @param report Built needle report
 * @param dailyRate Pieces per machine per day used for the days column
 */
export function downloadNeedleWiseExcel(report: NeedleWiseReport, dailyRate: number): void {
  const body = report.rows.map((row) => [
    row.needle,
    row.inactiveMachines,
    row.activeMachines,
    row.pendingQty,
    row.daysRequired ?? "",
    row.remarks.map((remark) => remark.text).join("; "),
  ]);

  downloadXlsxAoa(datedXlsxFilename("needle-wise-planning"), "Needle wise", [
    ["Daily rate / machine", dailyRate],
    [],
    ["Machine Needle", "Inactive Machine", "Active Machine", "Pending on Machines", "No of days", "Remarks"],
    ...body,
    [
      "Total",
      report.totals.inactiveMachines,
      report.totals.activeMachines,
      report.totals.pendingQty,
      report.totals.daysRequired ?? "",
      "",
    ],
  ]);
}

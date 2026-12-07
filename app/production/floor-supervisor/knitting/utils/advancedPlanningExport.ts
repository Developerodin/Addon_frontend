import { datedXlsxFilename, downloadXlsxAoa } from "@/shared/utils/xlsxExport";
import { padOtherPlans, type AdvancedPlanningRow } from "./machinePlanningHelpers";

/**
 * Downloads the advanced-planning machine queue as an .xlsx workbook.
 * @param rows Machine rows currently on screen
 * @param maxOtherPlans Widest remaining-plan count, so every row has the same columns
 */
export function downloadAdvancedPlanningExcel(rows: AdvancedPlanningRow[], maxOtherPlans: number): void {
  const planHeaders = Array.from({ length: maxOtherPlans }, (_, index) => [
    `Plan ${index + 1} article`,
    `Plan ${index + 1} rem/prod`,
  ]).flat();

  const body = rows.map((row) => {
    const plans = padOtherPlans(row.otherPlans, maxOtherPlans);
    return [
      row.season,
      row.type,
      row.needle,
      row.machineCode,
      row.runningPlan.articleNumber,
      row.runningPlan.qty,
      ...plans.flatMap((slot) => [slot.articleNumber, slot.qty]),
    ];
  });

  downloadXlsxAoa(datedXlsxFilename("advanced-planning"), "Advanced planning", [
    ["Season", "Type", "Needle", "M/c No.", "Running article", "Running rem/prod", ...planHeaders],
    ...body,
  ]);
}

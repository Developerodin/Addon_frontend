import type {
  PoAnalyticsResponse,
  YarnClosingTrendResponse,
  YarnTransactionAnalyticsResponse,
} from "../services/yarnInventoryService";
import { datedXlsxFilename, downloadXlsxSheets } from "@/shared/utils/xlsxExport";

/**
 * Downloads the PO analytics currently on screen.
 * @param analytics Loaded PO analytics payload
 */
export function downloadPoAnalyticsExcel(analytics: PoAnalyticsResponse): void {
  downloadXlsxSheets(datedXlsxFilename("po-analytics"), [
    {
      name: "Cards",
      rows: [
        ["Metric", "Value"],
        ["From", analytics.startDate],
        ["To", analytics.endDate],
        ["Date mode", analytics.dateMode],
        ["PO count", analytics.cards.poCount],
        ["Draft count", analytics.cards.draftCount],
        ["QC pending POs", analytics.cards.qcPendingPoCount],
        ["Ordered kg", analytics.cards.orderedKg],
        ["Received kg", analytics.cards.receivedAcceptedKg],
        ["Outstanding kg", analytics.cards.outstandingKg],
        ["Rejected kg", analytics.cards.rejectedKg],
      ],
    },
    {
      name: "By supplier",
      rows: [
        ["Supplier", "POs", "Ordered kg", "Received kg", "Outstanding kg"],
        ...analytics.bySupplier.map((row) => [
          row.supplierName,
          row.poCount,
          row.orderedKg,
          row.receivedAcceptedKg,
          row.outstandingKg,
        ]),
      ],
    },
    {
      name: "By status",
      rows: [["Status", "Count"], ...analytics.byStatus.map((row) => [row.status, row.count])],
    },
    {
      name: "By yarn",
      rows: [["Yarn", "Ordered kg"], ...analytics.byYarn.map((row) => [row.yarnName, row.orderedKg])],
    },
    {
      name: "Lots",
      rows: [
        ["Metric", "Value"],
        ["Total lots", analytics.lotsSummary.totalLots],
        ["Pending", analytics.lotsSummary.lot_pending],
        ["QC pending", analytics.lotsSummary.lot_qc_pending],
        ["Rejected", analytics.lotsSummary.lot_rejected],
        ["Accepted", analytics.lotsSummary.lot_accepted],
      ],
    },
  ]);
}

/**
 * Downloads whichever analytics tab is open. Throws when that tab has nothing loaded.
 * @param input Active tab and the payloads already on screen
 */
export function downloadActiveAnalyticsExcel(input: {
  tab: "purchase-orders" | "yarn";
  analytics: PoAnalyticsResponse | null;
  yarnName: string;
  transactions: YarnTransactionAnalyticsResponse | null;
  closing: YarnClosingTrendResponse | null;
}): void {
  if (input.tab === "yarn") {
    if (!input.yarnName) throw new Error("Pick a yarn first");
    downloadYarnAnalyticsExcel(input.yarnName, input.transactions, input.closing);
    return;
  }
  if (!input.analytics) throw new Error("No PO analytics to export");
  downloadPoAnalyticsExcel(input.analytics);
}

/**
 * Downloads the yarn analytics currently on screen.
 * @param yarnName Selected yarn label
 * @param transactions Transaction totals, when loaded
 * @param closing Daily closing series, when loaded
 */
export function downloadYarnAnalyticsExcel(
  yarnName: string,
  transactions: YarnTransactionAnalyticsResponse | null,
  closing: YarnClosingTrendResponse | null,
): void {
  downloadXlsxSheets(datedXlsxFilename("yarn-analytics"), [
    {
      name: "Transactions",
      rows: [
        ["Yarn", yarnName],
        ["From", transactions?.startDate || ""],
        ["To", transactions?.endDate || ""],
        [],
        ["Type", "Kg", "Count"],
        ...(transactions?.byType || []).map((row) => [row.transactionType, row.kg, row.count]),
      ],
    },
    {
      name: "Closing",
      rows: [["Date", "Closing kg"], ...(closing?.series || []).map((row) => [row.date, row.closingKg])],
    },
  ]);
}

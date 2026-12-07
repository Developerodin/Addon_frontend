import { datedXlsxFilename, downloadXlsxAoa } from "@/shared/utils/xlsxExport";
import type { OrderReportRow } from "./salesOrderReportModel";

/**
 * Downloads the visible sales-and-order rows as Excel.
 */
export function exportSalesOrderReport(rows: OrderReportRow[]): void {
  const headers = [
    "Date",
    "Order",
    "Addon order",
    "Client",
    "Client type",
    "Category",
    "Qty",
    "Current status",
    "Pick & pack",
    "Scanning",
    "Billing",
    "Invoice",
    "Dispatch",
    "Dispatch details",
    "Returns",
  ];
  const body = rows.map((row) => [
    row.dateLabel,
    row.orderNumber,
    row.addonOrderId,
    row.clientName,
    row.clientType,
    row.categories,
    row.qty,
    row.flowLabel,
    row.pickPack,
    row.scanning,
    row.billing,
    row.invoice,
    row.dispatch,
    row.dispatchDetails,
    row.returns,
  ]);
  downloadXlsxAoa(datedXlsxFilename("sales-and-order-report"), "Sales and orders", [headers, ...body]);
}

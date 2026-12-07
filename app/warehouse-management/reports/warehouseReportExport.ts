import type { WhmsInwardReceiveRow, WhmsWarehouseInventoryDTO } from "@/shared/services/whmsService";
import type { WarehouseReturn } from "@/shared/services/whmsFulfilmentService";
import type { WarehouseOrder } from "@/shared/services/whmsWarehouseOrderService";
import { datedXlsxFilename, downloadXlsxAoa } from "@/shared/utils/xlsxExport";
import { displayCode, orderQty, returnQty } from "./components/warehouseReportRows";

/**
 * Downloads the current warehouse stock rows.
 * @param rows Inventory rows after search
 */
export function downloadWarehouseStockExcel(rows: WhmsWarehouseInventoryDTO[]): void {
  downloadXlsxAoa(datedXlsxFilename("warehouse-stock"), "Warehouse stock", [
    ["Style", "Product", "Factory code", "Category", "Brand", "Total", "Blocked", "Available"],
    ...rows.map((row) => [
      row.styleCode || row.styleCodeMaster?.styleCode || "",
      row.product?.name || "",
      row.product?.factoryCode || "",
      row.product?.category || "",
      row.styleCodeMaster?.brand || "",
      row.quantities?.total ?? 0,
      row.quantities?.blocked ?? 0,
      row.quantities?.available ?? 0,
    ]),
  ]);
}

/**
 * Downloads the current inward-receive rows.
 * @param rows Inward rows after filters
 */
export function downloadInwardReportExcel(rows: WhmsInwardReceiveRow[]): void {
  downloadXlsxAoa(datedXlsxFilename("inward-report"), "Inward", [
    ["Received at", "Source", "Article", "Vendor code", "Style", "Brand", "Order", "Factory qty", "Received qty", "Status"],
    ...rows.map((row) => {
      const order = row.orderId;
      const orderNumber = order && typeof order === "object" ? order.orderNumber || "" : "";
      return [
        row.receivedAt || row.createdAt || "",
        row.inwardSource || "",
        row.articleNumber || "",
        row.vendorCode || "",
        displayCode(row.styleCode) === "—" ? "" : displayCode(row.styleCode),
        row.brand || "",
        orderNumber,
        row.QuantityFromFactory ?? 0,
        row.receivedQuantity ?? 0,
        row.status || "",
      ];
    }),
  ]);
}

/**
 * Downloads the current warehouse order fulfilment rows.
 * @param rows Orders after filters
 * @param label - Status label for a row
 */
export function downloadOrderFulfilmentExcel(
  rows: WarehouseOrder[],
  label: (order: WarehouseOrder) => string,
): void {
  downloadXlsxAoa(datedXlsxFilename("order-fulfilment-report"), "Fulfilment", [
    ["Date", "Order", "Client", "Client type", "Qty", "Status", "Courier", "Tracking", "Dispatch date"],
    ...rows.map((row) => [
      row.date || "",
      row.orderNumber || "",
      row.clientName || "",
      row.clientType || "",
      orderQty(row),
      label(row),
      row.dispatch?.courierName || "",
      row.dispatch?.trackingNumber || "",
      row.dispatch?.dispatchDate || "",
    ]),
  ]);
}

/**
 * Downloads the current warehouse return rows.
 * @param rows Returns after filters
 */
export function downloadReturnReportExcel(rows: WarehouseReturn[]): void {
  downloadXlsxAoa(datedXlsxFilename("return-report"), "Returns", [
    ["Created", "Return", "Type", "Order", "Invoice", "Client", "Reason", "Status", "Invoice qty", "Scanned", "Verified"],
    ...rows.map((row) => {
      const qty = returnQty(row);
      return [
        row.createdAt || "",
        row.returnNumber || "",
        row.type || "",
        row.orderNumber || "",
        row.invoiceNumber || "",
        row.clientName || "",
        row.reason || "",
        row.status || "",
        qty.invoice,
        qty.scanned,
        qty.verified,
      ];
    }),
  ]);
}

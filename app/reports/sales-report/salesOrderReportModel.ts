import {
  effectiveWarehouseOrderFlowStatus,
  warehouseOrderFlowStatusLabel,
  type WarehouseOrder,
  type WarehouseOrderDispatchDetails,
} from "@/shared/services/whmsWarehouseOrderService";
import type { WarehouseReturn, WhmsInvoice } from "@/shared/services/whmsFulfilmentService";

export interface OrderReportRow {
  id: string;
  dateKey: string;
  dateLabel: string;
  orderNumber: string;
  addonOrderId: string;
  clientName: string;
  clientType: string;
  categories: string;
  categoryList: string[];
  qty: number;
  flowLabel: string;
  bucket: string;
  pickPack: string;
  scanning: string;
  billing: string;
  dispatch: string;
  dispatchDetails: string;
  invoice: string;
  returns: string;
}

export interface ReportTotals {
  orders: number;
  qty: number;
  created: number;
  pick: number;
  scan: number;
  bill: number;
  dispatch: number;
  returns: number;
}

const FLOW_RANK: Record<string, number> = {
  "order-created": 0,
  picking: 1,
  "picking-done": 2,
  "barcode-in-progress": 3,
  "packing-done": 4,
  "sent-to-scanning": 5,
  "scanning-in-progress": 6,
  "scanning-done": 7,
  "sent-to-billing": 8,
  billed: 9,
  "ready-to-dispatch": 10,
  "ready-for-pickup": 10,
  "partial-dispatched": 11,
  dispatched: 12,
  delivered: 13,
};

/**
 * Local calendar date as yyyy-mm-dd.
 */
export function localIsoDate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

/**
 * Inclusive UTC bound for a date-picker value.
 */
export function dayBound(date: string, end: boolean): string {
  return end ? `${date}T23:59:59.999Z` : `${date}T00:00:00.000Z`;
}

/**
 * Default from-date: 90 days back, so the first open is not an empty month.
 */
export function defaultFromDate(now = new Date()): string {
  const start = new Date(now);
  start.setDate(start.getDate() - 89);
  return localIsoDate(start);
}

/**
 * en-IN date, or the raw value when it does not parse.
 */
export function formatReportDate(value?: string): string {
  if (!value) return "—";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return parsed.toLocaleDateString("en-IN");
}

/**
 * yyyy-mm-dd key in local time for grouping.
 */
export function dateKeyOf(value?: string): string {
  if (!value) return "unknown";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "unknown";
  return localIsoDate(parsed);
}

/**
 * Sum of single-pair and multi-pair line quantities.
 */
export function orderQty(order: WarehouseOrder): number {
  const single = order.styleCodeSinglePair?.reduce((sum, row) => sum + (Number(row.quantity) || 0), 0) ?? 0;
  const multi = order.styleCodeMultiPair?.reduce((sum, row) => sum + (Number(row.quantity) || 0), 0) ?? 0;
  return single + multi;
}

/**
 * Unique line types. Warehouse orders store category on the line `type` field.
 */
export function orderCategories(order: WarehouseOrder): string[] {
  const lines = [...(order.styleCodeSinglePair ?? []), ...(order.styleCodeMultiPair ?? [])];
  const names = new Set<string>();
  for (const line of lines) {
    const name = String(line.type || "").trim();
    names.add(name || "Uncategorised");
  }
  return names.size ? Array.from(names) : ["Uncategorised"];
}

/**
 * Pending / in progress / done for a slice of the fulfilment pipeline.
 */
function stageMark(flow: string, enter: number, done: number): string {
  if (flow === "cancelled") return "—";
  const rank = FLOW_RANK[flow];
  if (rank === undefined) return "—";
  if (rank < enter) return "Pending";
  if (rank < done) return "In progress";
  return "Done";
}

/**
 * Pick list through packing.
 */
export function pickPackMark(flow: string): string {
  return stageMark(flow, 1, 5);
}

/**
 * Sent to scanning through scanning done.
 */
export function scanningMark(flow: string): string {
  return stageMark(flow, 5, 8);
}

/**
 * Sent to billing through a final invoice.
 */
export function billingMark(flow: string): string {
  if (flow === "billed") return "Done";
  return stageMark(flow, 8, 10);
}

/**
 * Dispatch column, including partial, pickup, and delivered.
 */
export function dispatchMark(flow: string): string {
  if (flow === "partial-dispatched") return "Partial";
  if (flow === "delivered") return "Delivered";
  if (flow === "ready-for-pickup") return "Pickup";
  if (flow === "dispatched") return "Done";
  if (flow === "ready-to-dispatch") return "Ready";
  return stageMark(flow, 10, 12);
}

/**
 * Which KPI bucket the order is sitting in right now.
 */
export function currentBucket(flow: string): keyof Omit<ReportTotals, "orders" | "qty" | "returns"> {
  if (flow === "cancelled") return "created";
  if (["picking", "picking-done", "barcode-in-progress", "packing-done"].includes(flow)) return "pick";
  if (["sent-to-scanning", "scanning-in-progress", "scanning-done"].includes(flow)) return "scan";
  if (["sent-to-billing", "billed"].includes(flow)) return "bill";
  if (["ready-to-dispatch", "ready-for-pickup", "partial-dispatched", "dispatched", "delivered"].includes(flow)) {
    return "dispatch";
  }
  return "created";
}

/**
 * Courier, tracking, date, and box count on one line.
 */
export function dispatchDetailsLabel(details?: WarehouseOrderDispatchDetails): string {
  if (!details) return "—";
  const parts = [
    details.courierName,
    details.trackingNumber,
    details.dispatchDate ? formatReportDate(details.dispatchDate) : "",
    details.boxCount ? `${details.boxCount} boxes` : "",
    details.vehicleDetails,
  ].filter((part) => String(part || "").trim());
  return parts.length ? parts.join(" · ") : "—";
}

/**
 * Id from a string or a populated document.
 */
export function refId(value: unknown): string {
  if (!value) return "";
  if (typeof value === "string") return value;
  if (typeof value === "object") {
    const record = value as { id?: string; _id?: string };
    return String(record.id || record._id || "");
  }
  return "";
}

/**
 * Flatten warehouse orders with invoice and return joins into report rows.
 */
export function buildOrderRows(
  orders: WarehouseOrder[],
  returnsByOrder: Map<string, WarehouseReturn[]>,
  invoiceByOrder: Map<string, string>,
): OrderReportRow[] {
  return orders.map((order) => {
    const flow = effectiveWarehouseOrderFlowStatus(order);
    const categories = orderCategories(order);
    const returns = returnsByOrder.get(order.id) ?? [];
    const returnText = returns.length
      ? returns.map((row) => `${row.returnNumber} ${String(row.type).toUpperCase()} ${row.status}`).join("; ")
      : "—";
    return {
      id: order.id,
      dateKey: dateKeyOf(order.date || order.createdAt),
      dateLabel: formatReportDate(order.date || order.createdAt),
      orderNumber: order.orderNumber || "—",
      addonOrderId: order.addonOrderId || "—",
      clientName: order.clientName?.trim() || "—",
      clientType: order.clientType || "—",
      categories: categories.join(", "),
      categoryList: categories,
      qty: orderQty(order),
      flowLabel: flow === "cancelled" ? "Cancelled" : warehouseOrderFlowStatusLabel(flow),
      bucket: flow === "cancelled" ? "cancelled" : currentBucket(flow),
      pickPack: pickPackMark(flow),
      scanning: scanningMark(flow),
      billing: billingMark(flow),
      dispatch: dispatchMark(flow),
      dispatchDetails: dispatchDetailsLabel(order.dispatch),
      invoice: invoiceByOrder.get(order.id) || (order.invoiceId ? "Invoiced" : "—"),
      returns: returnText,
    };
  });
}

/**
 * Sorted category names present on the loaded orders. Used by the picker, not rendered as a table.
 */
export function distinctCategories(rows: OrderReportRow[]): string[] {
  const names = new Set<string>();
  for (const row of rows) {
    for (const name of row.categoryList) names.add(name);
  }
  return Array.from(names).sort((left, right) => left.localeCompare(right));
}

/**
 * Header counts for the filtered order set.
 */
export function summarizeRows(rows: OrderReportRow[]): ReportTotals {
  const totals: ReportTotals = {
    orders: rows.length,
    qty: 0,
    created: 0,
    pick: 0,
    scan: 0,
    bill: 0,
    dispatch: 0,
    returns: 0,
  };
  for (const row of rows) {
    totals.qty += row.qty;
    if (row.returns !== "—") totals.returns += 1;
    if (row.bucket === "pick") totals.pick += 1;
    else if (row.bucket === "scan") totals.scan += 1;
    else if (row.bucket === "bill") totals.bill += 1;
    else if (row.bucket === "dispatch") totals.dispatch += 1;
    else if (row.bucket === "created") totals.created += 1;
  }
  return totals;
}

/**
 * Index returns and non-cancelled invoices by warehouse order id.
 */
export function indexFulfilment(
  returns: WarehouseReturn[],
  invoices: WhmsInvoice[],
): { returnsByOrder: Map<string, WarehouseReturn[]>; invoiceByOrder: Map<string, string> } {
  const returnsByOrder = new Map<string, WarehouseReturn[]>();
  for (const row of returns) {
    const orderId = refId(row.orderId);
    if (!orderId) continue;
    const list = returnsByOrder.get(orderId) ?? [];
    list.push(row);
    returnsByOrder.set(orderId, list);
  }
  const invoiceByOrder = new Map<string, string>();
  for (const invoice of invoices) {
    if (invoice.status === "cancelled") continue;
    const orderId = refId(invoice.orderId);
    if (orderId && invoice.invoiceNumber) invoiceByOrder.set(orderId, invoice.invoiceNumber);
  }
  return { returnsByOrder, invoiceByOrder };
}

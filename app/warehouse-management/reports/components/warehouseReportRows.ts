import type { WhmsInwardReceiveRow, WhmsWarehouseInventoryDTO } from "@/shared/services/whmsService";
import type { WarehouseReturn } from "@/shared/services/whmsFulfilmentService";
import {
  effectiveWarehouseOrderFlowStatus,
  warehouseOrderFlowStatusLabel,
  type WarehouseOrder,
  type WarehouseOrderFlowStatus,
} from "@/shared/services/whmsWarehouseOrderService";

const OBJECT_ID = /^[a-f0-9]{24}$/i;

/**
 * Style or article text safe to show. Raw StyleCode document ids stay blank.
 * @param value - Stored code
 */
export function displayCode(value?: string | null): string {
  const text = String(value ?? "").trim();
  if (!text || OBJECT_ID.test(text)) return "—";
  return text;
}

const FULFILLED: ReadonlySet<WarehouseOrderFlowStatus> = new Set([
  "dispatched",
  "partial-dispatched",
  "ready-for-pickup",
  "delivered",
]);

/**
 * Ordered quantity across single and multi style lines.
 * @param order - Warehouse order
 */
export function orderQty(order: WarehouseOrder): number {
  const single = (order.styleCodeSinglePair ?? []).reduce((sum, row) => sum + (row.quantity || 0), 0);
  const multi = (order.styleCodeMultiPair ?? []).reduce((sum, row) => sum + (row.quantity || 0), 0);
  return single + multi;
}

/**
 * Human label for the order's current fulfilment stage.
 * @param order - Warehouse order
 */
export function fulfilmentLabel(order: WarehouseOrder): string {
  return warehouseOrderFlowStatusLabel(effectiveWarehouseOrderFlowStatus(order));
}

/**
 * Bucket used by the fulfilment summary tiles.
 * @param order - Warehouse order
 */
export function fulfilmentBucket(order: WarehouseOrder): "fulfilled" | "cancelled" | "pending" {
  const status = effectiveWarehouseOrderFlowStatus(order);
  if (status === "cancelled") return "cancelled";
  if (FULFILLED.has(status)) return "fulfilled";
  return "pending";
}

/**
 * Production order number on an inward row, when the source is populated.
 * @param row - Inward receive row
 */
export function inwardOrderNumber(row: WhmsInwardReceiveRow): string {
  const order = row.orderId;
  if (order && typeof order === "object") return order.orderNumber || "";
  return "";
}

/**
 * Display fields for a warehouse inventory row.
 * @param row - Inventory DTO
 */
export function stockFields(row: WhmsWarehouseInventoryDTO) {
  return {
    style: row.styleCode || row.styleCodeMaster?.styleCode || "—",
    product: row.product?.name || "—",
    factory: row.product?.factoryCode || "—",
    category: row.product?.category || "—",
    brand: row.styleCodeMaster?.brand || "—",
    total: row.quantities?.total ?? 0,
    blocked: row.quantities?.blocked ?? 0,
    available: row.quantities?.available ?? 0,
  };
}

/**
 * Sums invoice, scanned, and verified quantities on a return.
 * @param row - Warehouse return
 */
export function returnQty(row: WarehouseReturn): { invoice: number; scanned: number; verified: number } {
  return (row.items ?? []).reduce(
    (sum, item) => ({
      invoice: sum.invoice + (item.invoiceQty || 0),
      scanned: sum.scanned + (item.scannedQty || 0),
      verified: sum.verified + (item.verifiedQty || 0),
    }),
    { invoice: 0, scanned: 0, verified: 0 },
  );
}

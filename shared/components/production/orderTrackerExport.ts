import { productionService, type ProductionOrder } from "@/shared/services/productionService";
import { datedXlsxFilename, downloadXlsxAoa } from "@/shared/utils/xlsxExport";

const PAGE_LIMIT = 100;
const MAX_PAGES = 50;

export interface OrderTrackerExportFilters {
  search?: string;
  status?: string;
  priority?: string;
  currentFloor?: string;
}

/**
 * One tracker row as an Excel line. Floor qty is the same text shown in the grid.
 * @param order Tracker order
 */
function trackerRow(order: ProductionOrder): (string | number)[] {
  const floors = (order.floorSummary || []).map((floor) => `${floor.floor} ${floor.qty}`).join(", ");
  return [
    order.orderNumber,
    order.orderNote || "",
    order.priority,
    order.status,
    order.currentFloor || "",
    floors,
    order.articles?.length ?? 0,
    order.totalQty ?? 0,
    order.tillDispatchQty ?? 0,
    order.warehouseQty ?? 0,
  ];
}

/**
 * Downloads every order matching the tracker filters, not only the current page.
 * @param filters Active search and dropdown filters
 */
export async function downloadOrderTrackerExcel(filters: OrderTrackerExportFilters): Promise<number> {
  const collected: ProductionOrder[] = [];
  let page = 1;
  let totalPages = 1;

  while (page <= totalPages && page <= MAX_PAGES) {
    const response = await productionService.getOrders({
      page,
      limit: PAGE_LIMIT,
      sortBy: "createdAt:desc",
      view: "tracker",
      ...(filters.search && { search: filters.search }),
      ...(filters.status && { status: filters.status }),
      ...(filters.priority && { priority: filters.priority }),
      ...(filters.currentFloor && { currentFloor: filters.currentFloor }),
    });
    if (!response.success || !response.data) {
      throw new Error(response.error?.message || "Failed to load orders for export");
    }
    collected.push(...(response.data.results || []));
    totalPages = response.data.totalPages ?? 1;
    page += 1;
  }

  if (collected.length === 0) {
    throw new Error("No orders to export");
  }

  downloadXlsxAoa(datedXlsxFilename("order-tracker"), "Order tracker", [
    [
      "Order",
      "Note",
      "Priority",
      "Status",
      "Current floor",
      "Qty by floor",
      "Articles",
      "Total qty",
      "Till dispatch",
      "To warehouse",
    ],
    ...collected.map(trackerRow),
  ]);
  return collected.length;
}

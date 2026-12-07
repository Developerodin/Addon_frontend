import { whmsInvoices, whmsReturns, type WarehouseReturn, type WhmsInvoice } from "@/shared/services/whmsFulfilmentService";
import {
  whmsWarehouseOrders,
  type WarehouseClientType,
  type WarehouseOrder,
} from "@/shared/services/whmsWarehouseOrderService";

const PAGE_LIMIT = 200;
const MAX_PAGES = 40;

interface Page<T> {
  results?: T[];
  totalPages?: number;
}

/**
 * Walks a paginated WHMS list until the last page or the safety cap.
 */
async function collectPages<T>(load: (page: number) => Promise<Page<T>>): Promise<{ rows: T[]; truncated: boolean }> {
  const rows: T[] = [];
  let page = 1;
  let totalPages = 1;
  while (page <= totalPages && page <= MAX_PAGES) {
    const response = await load(page);
    rows.push(...(response.results ?? []));
    totalPages = response.totalPages || 1;
    page += 1;
  }
  return { rows, truncated: totalPages > MAX_PAGES };
}

/**
 * Warehouse orders in the date range. Client type is applied on the server so a two-year pull can be narrowed.
 */
export async function loadWarehouseOrders(
  dateFrom: string,
  dateTo: string,
  clientType?: WarehouseClientType,
): Promise<{ orders: WarehouseOrder[]; truncated: boolean }> {
  const page = await collectPages((pageNumber) =>
    whmsWarehouseOrders.list({
      dateFrom,
      dateTo,
      ...(clientType ? { clientType } : {}),
      page: pageNumber,
      limit: PAGE_LIMIT,
      sortBy: "date:desc",
    }),
  );
  return { orders: page.rows, truncated: page.truncated };
}

/**
 * All warehouse returns, used to attach RTO/RTV detail onto orders.
 */
export async function loadWarehouseReturns(): Promise<WarehouseReturn[]> {
  const page = await collectPages((pageNumber) => whmsReturns.list({ page: pageNumber, limit: PAGE_LIMIT }));
  return page.rows;
}

/**
 * Invoices so the report can show the invoice number next to billing status.
 */
export async function loadWarehouseInvoices(): Promise<WhmsInvoice[]> {
  const page = await collectPages((pageNumber) => whmsInvoices.list({ page: pageNumber, limit: PAGE_LIMIT }));
  return page.rows;
}

"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "react-hot-toast";
import { productionService, type ProductionOrder } from "@/shared/services/productionService";
import OrderTrackerColumnHint from "./OrderTrackerColumnHint";
import OrderViewModal from "./OrderViewModal";
import { downloadOrderTrackerExcel } from "./orderTrackerExport";

/** Max page buttons rendered in the pager. */
const MAX_PAGE_BUTTONS = 7;

const STATUS_OPTIONS = ["Pending", "In Progress", "Completed", "On Hold", "Short Close", "Cancelled"];
const PRIORITY_OPTIONS = ["Urgent", "High", "Medium", "Low"];
const FLOOR_OPTIONS = [
  "Knitting",
  "Linking",
  "Checking",
  "Washing",
  "Boarding",
  "Silicon",
  "Secondary Checking",
  "Branding",
  "Re-Boarding",
  "Final Checking",
  "Dispatch",
  "Warehouse",
];

/**
 * Tailwind classes for a production status pill.
 * @param status - Order status label
 */
function orderStatusClass(status: string): string {
  const classes: Record<string, string> = {
    Pending: "bg-yellow-100 text-yellow-800",
    "In Progress": "bg-blue-100 text-blue-800",
    Completed: "bg-green-100 text-green-800",
    "On Hold": "bg-red-100 text-red-800",
    Cancelled: "bg-gray-100 text-gray-800",
  };
  return classes[status] || "bg-gray-100 text-gray-800";
}

/**
 * Tailwind classes for a priority pill.
 * @param priority - Order priority label
 */
function orderPriorityClass(priority: string): string {
  const classes: Record<string, string> = {
    Urgent: "bg-red-100 text-red-800",
    High: "bg-orange-100 text-orange-800",
    Medium: "bg-yellow-100 text-yellow-800",
    Low: "bg-green-100 text-green-800",
  };
  return classes[priority] || "bg-gray-100 text-gray-800";
}

/**
 * Tailwind classes for a floor pill.
 * @param floor - Floor display name
 */
function orderFloorClass(floor: string): string {
  const classes: Record<string, string> = {
    Knitting: "bg-blue-100 text-blue-800",
    Linking: "bg-purple-100 text-purple-800",
    Checking: "bg-yellow-100 text-yellow-800",
    Washing: "bg-cyan-100 text-cyan-800",
    Boarding: "bg-orange-100 text-orange-800",
    Silicon: "bg-lime-100 text-lime-800",
    "Secondary Checking": "bg-amber-100 text-amber-800",
    Branding: "bg-pink-100 text-pink-800",
    "Re-Boarding": "bg-rose-100 text-rose-800",
    "Final Checking": "bg-indigo-100 text-indigo-800",
    Dispatch: "bg-teal-100 text-teal-800",
    Warehouse: "bg-green-100 text-green-800",
  };
  return classes[floor] || "bg-gray-100 text-gray-800";
}

/**
 * Production order tracker: one row per order, summary of floor qty on click.
 */
export default function OrderTrackerTab() {
  const [rows, setRows] = useState<ProductionOrder[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");
  const [floor, setFloor] = useState("");
  const [selected, setSelected] = useState<ProductionOrder | null>(null);
  const [exporting, setExporting] = useState(false);
  const requestSeq = useRef(0);

  useEffect(() => {
    const timer = setTimeout(() => setSearch(searchInput.trim()), 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const load = useCallback(async () => {
    const seq = ++requestSeq.current;
    setLoading(true);
    try {
      const response = await productionService.getOrders({
        page,
        limit,
        sortBy: "createdAt:desc",
        view: "tracker",
        ...(search && { search }),
        ...(status && { status }),
        ...(priority && { priority }),
        ...(floor && { currentFloor: floor }),
      });
      if (seq !== requestSeq.current) return;
      if (response.success && response.data) {
        const data = response.data;
        setRows(data.results || []);
        const tot = data.totalResults ?? 0;
        const safePages = tot === 0 ? 1 : Math.max(1, data.totalPages ?? 1);
        setTotalPages(safePages);
        setTotal(tot);
        if (page > safePages) setPage(safePages);
      } else {
        toast.error(response.error?.message || "Failed to load orders");
        setRows([]);
      }
    } catch (err: unknown) {
      if (seq !== requestSeq.current) return;
      toast.error(err instanceof Error ? err.message : "Failed to load orders");
      setRows([]);
    } finally {
      if (seq === requestSeq.current) setLoading(false);
    }
  }, [page, limit, search, status, priority, floor]);

  useEffect(() => {
    void load();
  }, [load]);

  /**
   * Clears search and every filter back to All.
   */
  const clearFilters = () => {
    setSearchInput("");
    setSearch("");
    setStatus("");
    setPriority("");
    setFloor("");
    setPage(1);
  };

  /**
   * Changes page and scrolls the table into view.
   * @param next - Target page
   */
  const handlePageChange = (next: number) => {
    setPage(Math.max(1, Math.min(next, totalPages)));
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  /**
   * Opens the same article drawer as Production Planning → view, then fills floor quantities.
   * @param order - Row from the tracker list
   */
  const openOrder = (order: ProductionOrder) => {
    setSelected(order);
    void productionService.getOrder(order.id).then((response) => {
      if (!response.success || !response.data) {
        toast.error(response.error?.message || "Failed to load order details");
        return;
      }
      setSelected((current) => (current && current.id === order.id ? response.data : current));
    }).catch((error: unknown) => {
      toast.error(error instanceof Error ? error.message : "Failed to load order details");
    });
  };

  const from = total === 0 ? 0 : (page - 1) * limit + 1;
  const to = Math.min(page * limit, total);

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2 border-b border-gray-100 p-[10px]">
        <label className="sr-only" htmlFor="order-tracker-search">
          Search by order number or note
        </label>
        <input
          id="order-tracker-search"
          type="search"
          value={searchInput}
          onChange={(event) => {
            setSearchInput(event.target.value);
            setPage(1);
          }}
          placeholder="Search order, note, or article..."
          className="h-8 w-[240px] rounded border border-gray-200 px-2 text-[12px] text-gray-800"
        />
        <label className="sr-only" htmlFor="order-tracker-status">
          Filter by status
        </label>
        <select
          id="order-tracker-status"
          value={status}
          onChange={(event) => {
            setStatus(event.target.value);
            setPage(1);
          }}
          aria-label="Filter by order status"
          className="h-8 rounded border border-gray-200 px-2 text-[12px] text-gray-800"
        >
          <option value="">All statuses</option>
          {STATUS_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
        <label className="sr-only" htmlFor="order-tracker-priority">
          Filter by priority
        </label>
        <select
          id="order-tracker-priority"
          value={priority}
          onChange={(event) => {
            setPriority(event.target.value);
            setPage(1);
          }}
          aria-label="Filter by priority"
          className="h-8 rounded border border-gray-200 px-2 text-[12px] text-gray-800"
        >
          <option value="">All priorities</option>
          {PRIORITY_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
        <label className="sr-only" htmlFor="order-tracker-floor">
          Filter by current floor
        </label>
        <select
          id="order-tracker-floor"
          value={floor}
          onChange={(event) => {
            setFloor(event.target.value);
            setPage(1);
          }}
          aria-label="Filter by current floor"
          className="h-8 rounded border border-gray-200 px-2 text-[12px] text-gray-800"
        >
          <option value="">All floors</option>
          {FLOOR_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
        <button
          type="button"
          disabled={loading || exporting || total === 0}
          onClick={() => {
            setExporting(true);
            void downloadOrderTrackerExcel({
              search,
              status,
              priority,
              currentFloor: floor,
            })
              .then((count) => toast.success(`Exported ${count.toLocaleString()} orders`))
              .catch((error: unknown) => {
                toast.error(error instanceof Error ? error.message : "Failed to export order tracker");
              })
              .finally(() => setExporting(false));
          }}
          className="ml-auto h-8 px-3 text-[11px] font-bold rounded bg-purple-600 text-white hover:bg-purple-700 disabled:opacity-40"
          aria-label="Export order tracker to Excel"
        >
          {exporting ? "Exporting…" : "Export Excel"}
        </button>
        {searchInput || status || priority || floor ? (
          <button
            type="button"
            onClick={clearFilters}
            className="h-8 rounded border border-gray-200 px-2 text-[11px] font-bold text-gray-600 hover:bg-gray-50"
          >
            Clear
          </button>
        ) : null}
        <label className="sr-only" htmlFor="order-tracker-limit">
          Orders per page
        </label>
        <select
          id="order-tracker-limit"
          value={limit}
          onChange={(event) => {
            setLimit(Number(event.target.value));
            setPage(1);
          }}
          aria-label="How many orders to show per page"
          className="h-8 rounded border border-gray-200 px-2 text-[12px] text-gray-800"
        >
          {[10, 25, 50, 100].map((size) => (
            <option key={size} value={size}>
              {size}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => void load()}
          className="h-8 rounded bg-purple-600 px-3 text-[11px] font-bold text-white hover:bg-purple-700"
          aria-label="Refresh order tracker"
        >
          Refresh
        </button>
      </div>

      {loading && rows.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20" role="status" aria-live="polite">
          <div className="mb-4 h-8 w-8 animate-spin rounded-full border-b-2 border-purple-600 opacity-50" />
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400">Loading</p>
        </div>
      ) : rows.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <h3 className="text-xs font-bold text-gray-400">No orders</h3>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-[12px]" aria-label="Order tracker">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50 text-left text-[10px] uppercase tracking-wide text-gray-500">
                  <th className="px-3 py-2 font-semibold" scope="col">Order</th>
                  <th className="px-3 py-2 font-semibold" scope="col">Note</th>
                  <th className="px-3 py-2 font-semibold" scope="col">Priority</th>
                  <th className="px-3 py-2 font-semibold" scope="col">Status</th>
                  <th className="px-3 py-2 font-semibold" scope="col">Current floor</th>
                  <th className="px-3 py-2 font-semibold" scope="col">
                    <OrderTrackerColumnHint label="Qty by floor" hintKey="qtyByFloor" />
                  </th>
                  <th className="px-3 py-2 text-right font-semibold" scope="col">Articles</th>
                  <th className="px-3 py-2 text-right font-semibold" scope="col">
                    <OrderTrackerColumnHint label="Total qty" hintKey="totalQty" align="right" />
                  </th>
                  <th className="px-3 py-2 text-right font-semibold" scope="col">
                    <OrderTrackerColumnHint label="Till dispatch" hintKey="tillDispatch" align="right" />
                  </th>
                  <th className="px-3 py-2 text-right font-semibold" scope="col">
                    <OrderTrackerColumnHint label="To warehouse" hintKey="toWarehouse" align="right" />
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((order) => {
                  const floors = order.floorSummary || [];
                  return (
                    <tr
                      key={order.id || order.orderNumber}
                      className="cursor-pointer border-b border-gray-100 hover:bg-purple-50/40"
                      onClick={() => openOrder(order)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          openOrder(order);
                        }
                      }}
                      tabIndex={0}
                      role="button"
                      aria-label={`Open articles for ${order.orderNumber}`}
                    >
                      <td className="px-3 py-2 font-bold text-gray-900">{order.orderNumber}</td>
                      <td className="max-w-[200px] truncate px-3 py-2 text-gray-600">{order.orderNote || "—"}</td>
                      <td className="px-3 py-2">
                        <span className={`inline-flex rounded px-1.5 py-0.5 text-[10px] font-medium ${orderPriorityClass(order.priority)}`}>
                          {order.priority}
                        </span>
                      </td>
                      <td className="px-3 py-2">
                        <span className={`inline-flex rounded px-1.5 py-0.5 text-[10px] font-medium ${orderStatusClass(order.status)}`}>
                          {order.status}
                        </span>
                      </td>
                      <td className="px-3 py-2">
                        <span className={`inline-flex rounded px-1.5 py-0.5 text-[10px] font-medium ${orderFloorClass(order.currentFloor || "")}`}>
                          {order.currentFloor || "—"}
                        </span>
                      </td>
                      <td className="px-3 py-2">
                        <div className="flex min-w-[520px] flex-wrap gap-1">
                          {floors.map((floor) => (
                            <span
                              key={floor.floorKey}
                              className={`inline-flex rounded px-1.5 py-0.5 text-[10px] font-medium ${orderFloorClass(floor.floor)}`}
                            >
                              {floor.floor} {floor.qty.toLocaleString()}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-3 py-2 text-right font-medium text-gray-900">
                        {(order.articles?.length ?? 0).toLocaleString()}
                      </td>
                      <td className="px-3 py-2 text-right font-semibold text-gray-900">
                        {(order.totalQty ?? 0).toLocaleString()}
                      </td>
                      <td className="px-3 py-2 text-right font-semibold text-gray-900">
                        {(order.tillDispatchQty ?? 0).toLocaleString()}
                      </td>
                      <td className="px-3 py-2 text-right font-semibold text-green-800">
                        {(order.warehouseQty ?? 0).toLocaleString()}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-gray-100 p-[10px] pt-4">
            <div className="text-[11px] font-medium text-[#495057]">
              Showing {from} to {to} of {total.toLocaleString()} orders
            </div>
            <nav className="flex items-center gap-1" aria-label="Order tracker pagination">
              <button
                type="button"
                onClick={() => handlePageChange(page - 1)}
                disabled={page <= 1}
                className="px-3 py-1.5 text-[11px] font-bold text-gray-400 hover:text-gray-600 disabled:opacity-30"
              >
                Prev
              </button>
              {Array.from({ length: Math.min(totalPages, MAX_PAGE_BUTTONS) }, (_, index) => {
                const pageNum =
                  totalPages <= MAX_PAGE_BUTTONS
                    ? index + 1
                    : page <= 4
                      ? index + 1
                      : page >= totalPages - 3
                        ? totalPages - 6 + index
                        : page - 3 + index;
                return (
                  <button
                    key={pageNum}
                    type="button"
                    onClick={() => handlePageChange(pageNum)}
                    aria-current={page === pageNum ? "page" : undefined}
                    className={`flex h-7 w-7 items-center justify-center rounded text-[11px] font-bold ${
                      page === pageNum ? "bg-purple-600 text-white shadow-md" : "text-gray-400 hover:bg-gray-50"
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => handlePageChange(page + 1)}
                disabled={page >= totalPages}
                className="px-3 py-1.5 text-[11px] font-bold text-gray-400 hover:text-gray-600 disabled:opacity-30"
              >
                Next
              </button>
            </nav>
          </div>
        </>
      )}

      {selected ? (
        <>
          <button
            type="button"
            className="fixed inset-0 z-40 bg-black/50"
            aria-label="Close order details"
            onClick={() => setSelected(null)}
          />
          <div className="fixed inset-y-0 right-0 z-50 flex w-full max-w-4xl flex-col bg-white shadow-2xl">
            <OrderViewModal order={selected} onClose={() => setSelected(null)} embedInDrawer />
          </div>
        </>
      ) : null}
    </div>
  );
}

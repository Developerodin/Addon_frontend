"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import type { WarehouseClientType } from "@/shared/services/whmsWarehouseOrderService";
import SalesOrderCategoryFilter from "./SalesOrderCategoryFilter";
import { exportSalesOrderReport } from "./salesOrderReportExport";
import { loadWarehouseInvoices, loadWarehouseOrders, loadWarehouseReturns } from "./salesOrderReportLoad";
import {
  buildOrderRows,
  dayBound,
  defaultFromDate,
  distinctCategories,
  indexFulfilment,
  localIsoDate,
  summarizeRows,
  type OrderReportRow,
} from "./salesOrderReportModel";
import SalesOrderRollups from "./SalesOrderRollups";
import SalesOrderTable from "./SalesOrderTable";

const LABEL = "!flex !flex-col items-stretch gap-1 text-[11px] font-semibold text-[#495057]";
const FIELD =
  "block h-8 w-full !bg-white !border !border-[#adb5bd] text-[12px] !text-[#323251] rounded px-2 focus:outline-none focus:!border-purple-600 focus:!ring-1 focus:!ring-purple-200";

/**
 * Returns the value only after the user pauses typing.
 */
function useDebouncedValue<T>(value: T, delayMs: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), delayMs);
    return () => window.clearTimeout(timer);
  }, [value, delayMs]);
  return debounced;
}

const CLIENT_TYPES: Array<{ value: "" | WarehouseClientType; label: string }> = [
  { value: "", label: "All" },
  { value: "Store", label: "Store" },
  { value: "Trade", label: "Trade" },
  { value: "Departmental", label: "Departmental" },
  { value: "Ecom", label: "Ecom" },
];

/**
 * True when the row matches the free-text search.
 */
function matchesQuery(row: OrderReportRow, query: string): boolean {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  return [row.orderNumber, row.addonOrderId, row.clientName, row.clientType, row.categories, row.flowLabel, row.invoice, row.returns]
    .join(" ")
    .toLowerCase()
    .includes(needle);
}

/**
 * Sales and order report. Date, client type, and category are filters so large ranges stay usable.
 */
export default function SalesOrderReportTab() {
  const [dateFrom, setDateFrom] = useState(defaultFromDate);
  const [dateTo, setDateTo] = useState(() => localIsoDate(new Date()));
  const [appliedFrom, setAppliedFrom] = useState(defaultFromDate);
  const [appliedTo, setAppliedTo] = useState(() => localIsoDate(new Date()));
  const [search, setSearch] = useState("");
  const [clientType, setClientType] = useState<"" | WarehouseClientType>("");
  const [category, setCategory] = useState("");
  const [rows, setRows] = useState<OrderReportRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [truncated, setTruncated] = useState(false);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);

  const load = useCallback(async (from: string, to: string, type: "" | WarehouseClientType) => {
    if (!from || !to || from > to) {
      setError("From date has to be on or before the to date.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const [orderPage, returnRows, invoiceRows] = await Promise.all([
        loadWarehouseOrders(dayBound(from, false), dayBound(to, true), type || undefined),
        loadWarehouseReturns(),
        loadWarehouseInvoices(),
      ]);
      const indexed = indexFulfilment(returnRows, invoiceRows);
      setRows(buildOrderRows(orderPage.orders, indexed.returnsByOrder, indexed.invoiceByOrder));
      setTruncated(orderPage.truncated);
      setAppliedFrom(from);
      setAppliedTo(to);
      setPage(1);
    } catch (err) {
      setRows([]);
      setTruncated(false);
      setError(err instanceof Error ? err.message : "Failed to load the sales and order report");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load(dateFrom, dateTo, "");
    // Initial range only. Later loads go through Apply so typing a date does not refetch mid-edit.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [load]);

  const debouncedSearch = useDebouncedValue(search, 300);
  const categories = useMemo(() => distinctCategories(rows), [rows]);
  const filtered = useMemo(
    () =>
      rows.filter(
        (row) =>
          (!category || row.categoryList.includes(category)) && matchesQuery(row, debouncedSearch),
      ),
    [rows, category, debouncedSearch],
  );

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, category]);
  const totals = useMemo(() => summarizeRows(filtered), [filtered]);

  return (
    <div className="px-[10px] py-[10px] space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[15px] font-bold text-gray-900">Sales and order report</h1>
          <p className="text-[11px] text-gray-500">
            Pick a date range and client type, then a category. The order list stays paged.
          </p>
        </div>
        <button
          type="button"
          className="h-8 px-3 text-[11px] font-bold rounded bg-purple-600 text-white hover:bg-purple-700 disabled:opacity-40"
          onClick={() => exportSalesOrderReport(filtered)}
          disabled={filtered.length === 0 || loading}
          aria-label="Export sales and order report to Excel"
        >
          Export Excel
        </button>
      </div>

      <form
        className="flex flex-wrap items-end gap-x-3 gap-y-2"
        onSubmit={(event) => {
          event.preventDefault();
          setCategory("");
          void load(dateFrom, dateTo, clientType);
        }}
      >
        <label className={`${LABEL} w-[148px]`}>
          <span>From</span>
          <input
            type="date"
            value={dateFrom}
            onChange={(event) => setDateFrom(event.target.value)}
            className={FIELD}
            aria-label="Report from date"
          />
        </label>
        <label className={`${LABEL} w-[148px]`}>
          <span>To</span>
          <input
            type="date"
            value={dateTo}
            onChange={(event) => setDateTo(event.target.value)}
            className={FIELD}
            aria-label="Report to date"
          />
        </label>
        <label className={`${LABEL} w-[160px]`}>
          <span>Client type</span>
          <span className="relative block">
            <select
              value={clientType}
              onChange={(event) => {
                const next = event.target.value as "" | WarehouseClientType;
                setClientType(next);
                setCategory("");
                void load(dateFrom, dateTo, next);
              }}
              className={`${FIELD} !appearance-none !bg-none !py-0 !pl-2 !pr-7 !leading-8`}
              aria-label="Filter by client type"
            >
              {CLIENT_TYPES.map((option) => (
                <option key={option.label} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <i
              className="ri-arrow-down-s-line pointer-events-none absolute right-1.5 top-1/2 -translate-y-1/2 text-[16px] leading-none text-[#495057]"
              aria-hidden="true"
            />
          </span>
        </label>
        <SalesOrderCategoryFilter
          categories={categories}
          value={category}
          onChange={(next) => {
            setCategory(next);
            setPage(1);
          }}
        />
        <label className={`${LABEL} flex-1 min-w-[200px]`}>
          <span>Search</span>
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Order, client, status, return"
            className={FIELD}
            aria-label="Search sales and order report"
          />
        </label>
        <button
          type="submit"
          className="h-8 self-end px-4 text-[11px] font-bold rounded bg-purple-600 text-white hover:bg-purple-700 disabled:opacity-40"
          disabled={loading}
        >
          {loading ? "Loading…" : "Apply"}
        </button>
      </form>

      {error ? (
        <div className="p-2.5 rounded border border-red-200 bg-red-50 text-red-700 text-[11px]" role="alert">
          {error}
        </div>
      ) : null}
      {truncated ? (
        <div className="p-2.5 rounded border border-amber-200 bg-amber-50 text-amber-800 text-[11px]" role="status">
          This range is larger than 8,000 orders. Narrow the dates or pick a client type. Showing {appliedFrom} to {appliedTo}
          {clientType ? `, ${clientType}` : ""}.
        </div>
      ) : null}

      <SalesOrderRollups totals={totals} />
      <SalesOrderTable
        rows={filtered}
        page={page}
        pageSize={pageSize}
        onPageChange={setPage}
        onPageSizeChange={(size) => {
          setPageSize(size);
          setPage(1);
        }}
        loading={loading}
      />
    </div>
  );
}

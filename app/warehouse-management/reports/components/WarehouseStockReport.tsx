"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { whmsWarehouseInventory, type WhmsWarehouseInventoryDTO } from "@/shared/services/whmsService";
import { downloadWarehouseStockExcel } from "../warehouseReportExport";
import { collectWhmsPages, WHMS_REPORT_PAGE_LIMIT } from "../warehouseReportLoad";
import { REPORT_FIELD, REPORT_LABEL, REPORT_TD, ReportSelect, ReportStats, ReportTable, formatQty, matchesQuery, pageSlice } from "./reportUi";
import { stockFields } from "./warehouseReportRows";

/**
 * Current warehouse inventory. Search is local; the list is the live stock snapshot.
 */
export default function WarehouseStockReport() {
  const [rows, setRows] = useState<WhmsWarehouseInventoryDTO[]>([]);
  const [search, setSearch] = useState("");
  const [stock, setStock] = useState<"all" | "available" | "blocked" | "zero">("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [truncated, setTruncated] = useState(false);
  const [page, setPage] = useState(1);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const pageResult = await collectWhmsPages((pageNumber) =>
        whmsWarehouseInventory.list({ page: pageNumber, limit: WHMS_REPORT_PAGE_LIMIT, sortBy: "createdAt:desc" }),
      );
      setRows(pageResult.rows);
      setTruncated(pageResult.truncated);
      setPage(1);
    } catch (err) {
      setRows([]);
      setError(err instanceof Error ? err.message : "Failed to load warehouse stock");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = useMemo(() => {
    return rows.filter((row) => {
      const fields = stockFields(row);
      if (stock === "available" && fields.available <= 0) return false;
      if (stock === "blocked" && fields.blocked <= 0) return false;
      if (stock === "zero" && fields.total !== 0) return false;
      return matchesQuery(search, [fields.style, fields.product, fields.factory, fields.category, fields.brand]);
    });
  }, [rows, search, stock]);

  useEffect(() => {
    setPage(1);
  }, [search, stock]);

  const totals = useMemo(
    () =>
      filtered.reduce(
        (sum, row) => {
          const fields = stockFields(row);
          return {
            total: sum.total + fields.total,
            blocked: sum.blocked + fields.blocked,
            available: sum.available + fields.available,
          };
        },
        { total: 0, blocked: 0, available: 0 },
      ),
    [filtered],
  );

  const visible = pageSlice(filtered, page, 25);

  return (
    <div className="px-[10px] py-[10px] space-y-3">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[15px] font-bold text-gray-900">Warehouse stock</h1>
          <p className="text-[11px] text-gray-500">Live inventory: total, blocked, and available by style code.</p>
        </div>
        <button
          type="button"
          className="h-8 px-3 text-[11px] font-bold rounded bg-purple-600 text-white hover:bg-purple-700 disabled:opacity-40"
          onClick={() => downloadWarehouseStockExcel(filtered)}
          disabled={filtered.length === 0 || loading}
          aria-label="Export warehouse stock to Excel"
        >
          Export Excel
        </button>
      </header>
      <form className="flex flex-wrap items-end gap-3" onSubmit={(event) => event.preventDefault()}>
        <ReportSelect
          label="Stock"
          widthClass="w-[180px]"
          value={stock}
          onChange={(event) => setStock(event.target.value as typeof stock)}
          aria-label="Filter warehouse stock"
        >
          <option value="all">All</option>
          <option value="available">Has available</option>
          <option value="blocked">Has blocked</option>
          <option value="zero">Zero total</option>
        </ReportSelect>
        <label className={`${REPORT_LABEL} flex-1 min-w-[200px]`}>
          <span>Search</span>
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Style, product, factory, brand"
            className={REPORT_FIELD}
            aria-label="Search warehouse stock"
          />
        </label>
        <button type="button" className="h-8 px-4 text-[11px] font-bold rounded border border-gray-300" onClick={() => void load()} disabled={loading}>
          {loading ? "Loading…" : "Refresh"}
        </button>
      </form>
      {error ? <div className="p-2.5 rounded border border-red-200 bg-red-50 text-red-700 text-[11px]" role="alert">{error}</div> : null}
      {truncated ? <div className="p-2.5 rounded border border-amber-200 bg-amber-50 text-amber-800 text-[11px]" role="status">Showing the first 8,000 stock rows.</div> : null}
      <ReportStats
        items={[
          { label: "Styles", value: formatQty(filtered.length) },
          { label: "Total", value: formatQty(totals.total) },
          { label: "Blocked", value: formatQty(totals.blocked) },
          { label: "Available", value: formatQty(totals.available) },
        ]}
      />
      <ReportTable
        label="Warehouse stock"
        columns={["Style", "Product", "Factory", "Category", "Brand", "Total", "Blocked", "Available"]}
        loading={loading}
        empty="No stock rows"
        page={page}
        pageSize={25}
        total={filtered.length}
        onPageChange={setPage}
        rows={visible.map((row) => {
          const fields = stockFields(row);
          return (
            <tr key={row.id}>
              <td className={`${REPORT_TD} font-semibold`}>{fields.style}</td>
              <td className={REPORT_TD}>{fields.product}</td>
              <td className={REPORT_TD}>{fields.factory}</td>
              <td className={REPORT_TD}>{fields.category}</td>
              <td className={REPORT_TD}>{fields.brand}</td>
              <td className={`${REPORT_TD} text-right`}>{formatQty(fields.total)}</td>
              <td className={`${REPORT_TD} text-right`}>{formatQty(fields.blocked)}</td>
              <td className={`${REPORT_TD} text-right`}>{formatQty(fields.available)}</td>
            </tr>
          );
        })}
      />
    </div>
  );
}

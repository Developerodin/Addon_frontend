"use client";

import React, { useCallback, useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import {
  productionService,
  type ArticlePositionMetrics,
  type ArticlePositionRow,
} from "@/shared/services/productionService";
import { fetchAllPaginatedResults, REPORT_EXPORT_PAGE_SIZE } from "@/shared/utils/fetchAllPaginated";
import ArticlePositionFormulaDrawer from "./ArticlePositionFormulaDrawer";
import ArticlePositionOrdersDrawer from "./ArticlePositionOrdersDrawer";
import ArticlePositionTable from "./ArticlePositionTable";
import ArticlePositionToolbar from "./ArticlePositionToolbar";
import { downloadArticlePositionExcel } from "./articlePositionExport";
import type { ArticlePositionColumnKey } from "./articlePositionFormulas";

const MAX_PAGE_BUTTONS = 7;

const EMPTY_METRICS: ArticlePositionMetrics = {
  warehouseStock: 0,
  qcPending: 0,
  productionStock: 0,
  inTransit: 0,
  vendorPending: {},
  vendorPendingTotal: 0,
  orderCount: 0,
  orderPlannedQty: 0,
  pipeline: 0,
};

/**
 * Article reports: search, paging, Excel, formulas, and the position table.
 */
export default function ArticlePositionTab() {
  const [rows, setRows] = useState<ArticlePositionRow[]>([]);
  const [totals, setTotals] = useState<ArticlePositionMetrics>(EMPTY_METRICS);
  const [pageTotals, setPageTotals] = useState<ArticlePositionMetrics>(EMPTY_METRICS);
  const [vendorColumns, setVendorColumns] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [catalogTotal, setCatalogTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [formulaColumn, setFormulaColumn] = useState<ArticlePositionColumnKey | null>(null);
  const [ordersRow, setOrdersRow] = useState<ArticlePositionRow | null>(null);
  const [exporting, setExporting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await productionService.getArticlePositionReport({
        page,
        limit,
        sortBy: "factoryCode:asc",
        ...(search.trim() && { search: search.trim() }),
      });
      if (response.success && response.data) {
        const data = response.data;
        setRows(data.results || []);
        setTotals(data.totals || EMPTY_METRICS);
        setPageTotals(data.pageTotals || EMPTY_METRICS);
        setVendorColumns(data.vendorColumns || []);
        const tot = data.total ?? 0;
        const safePages = tot === 0 ? 1 : Math.max(1, data.totalPages ?? 1);
        setTotalPages(safePages);
        setTotal(tot);
        setCatalogTotal(data.catalogTotal ?? tot);
        if (page > safePages) setPage(safePages);
      } else {
        toast.error(response.error?.message || "Failed to load Article reports");
        setRows([]);
      }
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to load Article reports");
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, [page, limit, search]);

  useEffect(() => {
    const timer = setTimeout(() => void load(), search ? 400 : 0);
    return () => clearTimeout(timer);
  }, [load]);

  /**
   * Changes page and scrolls the table back to the top.
   * @param next Target page
   */
  const handlePageChange = (next: number) => {
    setPage(Math.max(1, Math.min(next, totalPages)));
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  };

  /** Resets to page 1 when search or page size changes. */
  const withPageReset = <T,>(setter: (value: T) => void) => (value: T) => {
    setter(value);
    setPage(1);
  };

  /** Export the rows currently on screen. */
  const handleExportPage = () => {
    if (!rows.length) {
      toast.error("No rows to export");
      return;
    }
    downloadArticlePositionExcel(rows, totals, vendorColumns, "page");
  };

  /** Fetch every matching page and download the full report. */
  const handleExportAll = async () => {
    if (totalPages <= 1) {
      downloadArticlePositionExcel(rows, totals, vendorColumns, "full");
      return;
    }
    setExporting(true);
    try {
      const allRows = await fetchAllPaginatedResults<ArticlePositionRow>(async (pageNum, pageLimit) => {
        const response = await productionService.getArticlePositionReport({
          page: pageNum,
          limit: pageLimit,
          sortBy: "factoryCode:asc",
          ...(search.trim() && { search: search.trim() }),
        });
        if (!response.success) {
          throw new Error(response.error?.message || "Failed to load Article reports for export");
        }
        return response;
      }, REPORT_EXPORT_PAGE_SIZE);
      if (!allRows.length) {
        toast.error("No rows to export");
        return;
      }
      downloadArticlePositionExcel(allRows, totals, vendorColumns, "full");
      toast.success(`Exported ${allRows.length.toLocaleString()} items`);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to export Article reports");
    } finally {
      setExporting(false);
    }
  };

  const from = total === 0 ? 0 : (page - 1) * limit + 1;
  const to = Math.min(page * limit, total);

  return (
    <div>
      <ArticlePositionToolbar
        search={search}
        onSearchChange={withPageReset(setSearch)}
        limit={limit}
        onLimitChange={withPageReset(setLimit)}
        loading={loading}
        canExport={rows.length > 0}
        exporting={exporting}
        pageCount={rows.length}
        totalPages={totalPages}
        onRefresh={() => void load()}
        onExportPage={handleExportPage}
        onExportAll={() => void handleExportAll()}
        matchCount={total}
        catalogTotal={catalogTotal}
      />

      {loading && rows.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20" role="status" aria-live="polite">
          <div className="mb-4 h-8 w-8 animate-spin rounded-full border-b-2 border-purple-600 opacity-50" />
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400">Loading</p>
        </div>
      ) : rows.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-gray-50">
            <i className="ri-inbox-line text-xl text-gray-200" aria-hidden="true" />
          </div>
          <h3 className="mb-1 text-xs font-bold text-gray-400">NO ARTICLE REPORT DATA</h3>
          {search.trim() ? (
            <p className="text-[11px] text-gray-400">
              Nothing matches “{search.trim()}”. Clear search to see {catalogTotal.toLocaleString() || "all"} catalog
              items.
            </p>
          ) : null}
        </div>
      ) : (
        <>
          <ArticlePositionTable
            rows={rows}
            pageTotals={pageTotals}
            totals={totals}
            total={total}
            vendorColumns={vendorColumns}
            onOpenFormula={setFormulaColumn}
            onOpenOrders={setOrdersRow}
          />
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-gray-100 p-[10px] pt-4">
            <div className="text-[11px] font-medium text-[#495057]">
              Showing {from} to {to} of {total.toLocaleString()} items
            </div>
            <nav className="flex items-center gap-1" aria-label="Article reports pagination">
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

      <ArticlePositionFormulaDrawer columnKey={formulaColumn} onClose={() => setFormulaColumn(null)} />
      <ArticlePositionOrdersDrawer row={ordersRow} onClose={() => setOrdersRow(null)} />
    </div>
  );
}

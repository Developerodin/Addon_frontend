"use client";

import React from "react";
import ReportExcelExportMenu from "@/shared/components/production/ReportExcelExportMenu";

export interface ArticlePositionToolbarProps {
  search: string;
  onSearchChange: (value: string) => void;
  limit: number;
  onLimitChange: (value: number) => void;
  loading: boolean;
  canExport: boolean;
  exporting?: boolean;
  pageCount: number;
  totalPages: number;
  onRefresh: () => void;
  onExportPage: () => void;
  onExportAll: () => void;
  matchCount: number;
  catalogTotal: number;
}

const PAGE_SIZES = [10, 25, 50, 100] as const;

const SELECT_CLASS =
  "bg-white border border-gray-200 text-[#495057] text-[11px] font-medium rounded px-2 py-1.5 focus:ring-0 focus:border-purple-300";

/**
 * Search, page size, refresh, and Excel export for Article reports.
 */
export default function ArticlePositionToolbar({
  search,
  onSearchChange,
  limit,
  onLimitChange,
  loading,
  canExport,
  exporting = false,
  pageCount,
  totalPages,
  onRefresh,
  onExportPage,
  onExportAll,
  matchCount,
  catalogTotal,
}: ArticlePositionToolbarProps) {
  const filtered = search.trim().length > 0;

  return (
    <div className="px-[10px] pt-[10px] pb-2 space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <label htmlFor="article-position-search" className="sr-only">
          Search Article reports
        </label>
        <div className="relative flex-1 min-w-[220px] max-w-md">
          <i className="ri-search-line absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm" aria-hidden="true" />
          <input
            id="article-position-search"
            type="search"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Factory code, vendor code, name, or brand"
            className="w-full bg-white border border-gray-200 text-[#495057] text-[12px] rounded pl-8 pr-8 py-1.5 focus:ring-0 focus:border-purple-300"
            aria-label="Search Article reports"
          />
          {search ? (
            <button
              type="button"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-700"
              onClick={() => onSearchChange("")}
              aria-label="Clear search"
            >
              <i className="ri-close-line text-sm" aria-hidden="true" />
            </button>
          ) : null}
        </div>

        <div className="flex items-center gap-1.5">
          <label htmlFor="article-position-page-size" className="text-[11px] font-medium text-gray-600 whitespace-nowrap">
            Rows / page
          </label>
          <select
            id="article-position-page-size"
            className={SELECT_CLASS}
            value={limit}
            onChange={(event) => onLimitChange(Number(event.target.value))}
            aria-label="How many rows to show per page"
          >
            {PAGE_SIZES.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          className="flex items-center gap-1.5 px-3 py-1.5 bg-purple-600 text-white text-[11px] font-bold rounded hover:bg-purple-700 disabled:opacity-50"
          onClick={onRefresh}
          disabled={loading}
          aria-label="Refresh Article reports"
        >
          <i className={`ri-refresh-line text-xs ${loading ? "animate-spin" : ""}`} aria-hidden="true" />
          Refresh
        </button>

        <ReportExcelExportMenu
          disabled={loading || !canExport}
          exporting={exporting}
          pageCount={pageCount}
          totalCount={matchCount}
          totalPages={totalPages}
          onExportPage={onExportPage}
          onExportAll={onExportAll}
        />
      </div>
      <p className="text-[11px] text-gray-500" role="status">
        {filtered ? (
          <>
            Search matches <span className="font-bold text-[#495057]">{matchCount.toLocaleString()}</span> of{" "}
            <span className="font-bold text-[#495057]">{catalogTotal.toLocaleString()}</span> catalog items.
          </>
        ) : (
          <>
            <span className="font-bold text-[#495057]">{catalogTotal.toLocaleString()}</span> catalog items, one row per
            factory code.
          </>
        )}{" "}
        Warehouse stock is finished goods already in the warehouse. Production stock is still on the floor.
        Production orders are open factory orders. The amber columns are vendor purchase orders still open
        (ordered minus received) — the company name is the vendor, not a warehouse or a production order.
      </p>
    </div>
  );
}

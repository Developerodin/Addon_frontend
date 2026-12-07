"use client";

import React from "react";
import type { ArticleReportsDashboard } from "@/shared/services/articleReportsDashboardService";
import { formatQty } from "./format";
import SectionInfo from "./SectionInfo";

interface SummaryTablesProps {
  data: ArticleReportsDashboard;
  onSelect: (factoryCode: string) => void;
}

const NUM = "px-3 py-2 text-right font-medium whitespace-nowrap";
const NUM_CELL = "px-3 py-2 text-right tabular-nums whitespace-nowrap text-gray-900";

/**
 * The eight factory codes with the highest pipeline. The heading sits outside any grid.
 */
export default function SummaryTables({ data, onSelect }: SummaryTablesProps) {
  const rows = data.top;

  return (
    <section aria-labelledby="article-tables-heading" className="space-y-4">
      <h2 id="article-tables-heading" className="text-sm font-semibold text-gray-900">Tables</h2>
      <article className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <header className="flex items-start justify-between gap-2 border-b border-gray-100 px-4 py-3">
          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-gray-900">Largest pipelines</h3>
            <p className="text-xs text-gray-500">Factory code, design, and the parts of the pipeline</p>
          </div>
          <SectionInfo id="articlesTable" />
        </header>
        <div className="overflow-auto">
          <table className="w-full table-fixed text-sm">
            <caption className="sr-only">Eight factory codes with the highest article pipeline</caption>
            <colgroup>
              <col className="w-[12%]" />
              <col className="w-[22%]" />
              <col className="w-[14%]" />
              <col className="w-[10%]" />
              <col className="w-[8%]" />
              <col className="w-[10%]" />
              <col className="w-[8%]" />
              <col className="w-[8%]" />
              <col className="w-[8%]" />
            </colgroup>
            <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
              <tr>
                <th className="px-3 py-2 text-left font-medium">Factory</th>
                <th className="px-3 py-2 text-left font-medium">Design</th>
                <th className="px-3 py-2 text-left font-medium">Brand</th>
                <th className={NUM}>Warehouse</th>
                <th className={NUM}>QC</th>
                <th className={NUM}>Production</th>
                <th className={NUM}>Transit</th>
                <th className={NUM}>Vendor</th>
                <th className={NUM}>Pipeline</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-3 py-8 text-center text-sm text-gray-500">No articles in the catalog.</td>
                </tr>
              ) : (
                rows.map((row) => (
                  <tr key={`${row.factoryCode}-${row.design}`} className="border-t border-gray-100">
                    <td className="truncate px-3 py-2 font-medium text-gray-900" title={row.factoryCode}>
                      <button
                        type="button"
                        onClick={() => onSelect(row.factoryCode)}
                        className="truncate text-left text-violet-700 hover:text-violet-900"
                      >
                        {row.factoryCode}
                      </button>
                    </td>
                    <td className="truncate px-3 py-2 text-gray-700" title={row.design}>{row.design}</td>
                    <td className="truncate px-3 py-2 text-gray-700" title={row.brand || "—"}>{row.brand || "—"}</td>
                    <td className={NUM_CELL}>{formatQty(row.warehouseStock)}</td>
                    <td className={NUM_CELL}>{formatQty(row.qcPending)}</td>
                    <td className={NUM_CELL}>{formatQty(row.productionStock)}</td>
                    <td className={NUM_CELL}>{formatQty(row.inTransit)}</td>
                    <td className={NUM_CELL}>{formatQty(row.vendorPending)}</td>
                    <td className={NUM_CELL}>{formatQty(row.pipeline)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </article>
    </section>
  );
}

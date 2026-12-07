"use client";

import React from "react";
import type { ProductionReportsDashboard } from "@/shared/services/productionReportsDashboardService";
import { formatAxisDate, formatQty } from "./dates";
import SectionInfo from "./SectionInfo";

interface SummaryTablesProps {
  data: ProductionReportsDashboard;
}

/**
 * Short tables that sit under the charts: output rows, floor backlog, unplanned articles.
 */
export default function SummaryTables({ data }: SummaryTablesProps) {
  return (
    <section aria-labelledby="summary-tables-heading" className="grid grid-cols-1 gap-4 xl:grid-cols-3">
      <h2 id="summary-tables-heading" className="sr-only">
        Summary tables
      </h2>
      <article className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <header className="flex items-start justify-between gap-2 border-b border-gray-100 px-4 py-3">
          <div>
            <h3 className="text-sm font-semibold text-gray-900">Output by row</h3>
            <p className="text-xs text-gray-500">Top lines from the daily production summary</p>
          </div>
          <SectionInfo id="outputTable" />
        </header>
        <table className="w-full text-sm">
          <caption className="sr-only">Daily production rows inside the selected dates</caption>
          <thead className="bg-gray-50 text-left text-xs text-gray-500">
            <tr>
              <th scope="col" className="px-4 py-2 font-medium">Row</th>
              <th scope="col" className="px-4 py-2 text-right font-medium">Pairs</th>
            </tr>
          </thead>
          <tbody>
            {data.daily.topRows.length === 0 ? (
              <tr>
                <td colSpan={2} className="px-4 py-6 text-center text-gray-400">No output in this range</td>
              </tr>
            ) : (
              data.daily.topRows.map((row) => (
                <tr key={row.label} className="border-t border-gray-100">
                  <th scope="row" className="px-4 py-2 text-left font-medium text-gray-800">{row.label}</th>
                  <td className="px-4 py-2 text-right tabular-nums text-gray-700">{formatQty(row.total)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </article>

      <article className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <header className="flex items-start justify-between gap-2 border-b border-gray-100 px-4 py-3">
          <div>
            <h3 className="text-sm font-semibold text-gray-900">Backlog by floor</h3>
            <p className="text-xs text-gray-500">
              {data.backlog.asOfDate ? `As of ${formatAxisDate(data.backlog.asOfDate)}` : "No live day in range"}
            </p>
          </div>
          <SectionInfo id="backlogTable" />
        </header>
        <div className="max-h-80 overflow-auto">
          <table className="w-full text-sm">
            <caption className="sr-only">Pending and upcoming quantity by floor</caption>
            <thead className="sticky top-0 bg-gray-50 text-left text-xs text-gray-500">
              <tr>
                <th scope="col" className="px-4 py-2 font-medium">Floor</th>
                <th scope="col" className="px-4 py-2 text-right font-medium">Pending</th>
                <th scope="col" className="px-4 py-2 text-right font-medium">Upcoming</th>
              </tr>
            </thead>
            <tbody>
              {data.backlog.floors.map((floor) => (
                <tr key={floor.key} className="border-t border-gray-100">
                  <th scope="row" className="px-4 py-2 text-left font-medium text-gray-800">{floor.label}</th>
                  <td className="px-4 py-2 text-right tabular-nums text-gray-700">{formatQty(floor.pending)}</td>
                  <td className="px-4 py-2 text-right tabular-nums text-gray-700">{formatQty(floor.upcoming)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </article>

      <article className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <header className="flex items-start justify-between gap-2 border-b border-gray-100 px-4 py-3">
          <div>
            <h3 className="text-sm font-semibold text-gray-900">Needs planning</h3>
            <p className="text-xs text-gray-500">Largest unplanned articles from Needle Wise</p>
          </div>
          <SectionInfo id="unplannedTable" />
        </header>
        <table className="w-full text-sm">
          <caption className="sr-only">Articles with knitting pending and no machine</caption>
          <thead className="bg-gray-50 text-left text-xs text-gray-500">
            <tr>
              <th scope="col" className="px-4 py-2 font-medium">Article</th>
              <th scope="col" className="px-4 py-2 font-medium">Order</th>
              <th scope="col" className="px-4 py-2 text-right font-medium">Qty</th>
            </tr>
          </thead>
          <tbody>
            {data.orderSummary.unplannedTop.length === 0 ? (
              <tr>
                <td colSpan={3} className="px-4 py-6 text-center text-gray-400">Nothing waiting to be planned</td>
              </tr>
            ) : (
              data.orderSummary.unplannedTop.map((row) => (
                <tr key={`${row.orderNumber}-${row.articleNumber}`} className="border-t border-gray-100">
                  <th scope="row" className="px-4 py-2 text-left font-medium text-gray-800">{row.articleNumber || "—"}</th>
                  <td className="px-4 py-2 text-gray-700">{row.orderNumber || "—"}</td>
                  <td className="px-4 py-2 text-right tabular-nums text-gray-700">{formatQty(row.qty)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </article>
    </section>
  );
}

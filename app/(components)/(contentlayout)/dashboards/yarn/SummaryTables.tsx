"use client";

import React from "react";
import type { YarnReportsDashboard } from "@/shared/services/yarnReportsDashboardService";
import { formatKg } from "./format";
import SectionInfo from "./SectionInfo";

interface SummaryTablesProps {
  data: YarnReportsDashboard;
}

/**
 * Tables under the charts: yarn demand, suppliers, and closing stock.
 */
export default function SummaryTables({ data }: SummaryTablesProps) {
  return (
    <section aria-labelledby="yarn-summary-tables-heading" className="grid grid-cols-1 gap-4 xl:grid-cols-3">
      <h2 id="yarn-summary-tables-heading" className="sr-only">Summary tables</h2>

      <article className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <header className="flex items-start justify-between gap-2 border-b border-gray-100 px-4 py-3">
          <div>
            <h3 className="text-sm font-semibold text-gray-900">Yarn demand</h3>
            <p className="text-xs text-gray-500">Top 8 by outstanding kg</p>
          </div>
          <SectionInfo id="demandTable" />
        </header>
        <div className="max-h-80 overflow-auto">
          <table className="w-full text-sm">
            <caption className="sr-only">Yarns with the highest outstanding demand</caption>
            <thead className="sticky top-0 bg-gray-50 text-left text-xs text-gray-500">
              <tr>
                <th scope="col" className="px-4 py-2 font-medium">Yarn</th>
                <th scope="col" className="px-4 py-2 text-right font-medium">Outstanding</th>
                <th scope="col" className="px-4 py-2 text-right font-medium">ST</th>
              </tr>
            </thead>
            <tbody>
              {data.demand.yarns.length === 0 ? (
                <tr><td colSpan={3} className="px-4 py-6 text-center text-gray-400">No outstanding demand</td></tr>
              ) : data.demand.yarns.map((row) => (
                <tr key={row.yarnName} className="border-t border-gray-100">
                  <th scope="row" className="px-4 py-2 text-left font-medium text-gray-800">
                    {row.yarnName}
                    {row.shortOnSt ? <span className="mt-0.5 block text-[11px] font-normal text-rose-600">Short on ST</span> : null}
                  </th>
                  <td className="px-4 py-2 text-right tabular-nums text-gray-700">{formatKg(row.outstandingKg)}</td>
                  <td className="px-4 py-2 text-right tabular-nums text-gray-700">{formatKg(row.shortTermKg)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </article>

      <article className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <header className="flex items-start justify-between gap-2 border-b border-gray-100 px-4 py-3">
          <div>
            <h3 className="text-sm font-semibold text-gray-900">Suppliers</h3>
            <p className="text-xs text-gray-500">Top 8 by ordered kg</p>
          </div>
          <SectionInfo id="supplierTable" />
        </header>
        <div className="max-h-80 overflow-auto">
          <table className="w-full text-sm">
            <caption className="sr-only">Top suppliers by ordered kilograms</caption>
            <thead className="sticky top-0 bg-gray-50 text-left text-xs text-gray-500">
              <tr>
                <th scope="col" className="px-4 py-2 font-medium">Supplier</th>
                <th scope="col" className="px-4 py-2 text-right font-medium">Ordered</th>
                <th scope="col" className="px-4 py-2 text-right font-medium">Open</th>
              </tr>
            </thead>
            <tbody>
              {data.po.suppliers.length === 0 ? (
                <tr><td colSpan={3} className="px-4 py-6 text-center text-gray-400">No purchase orders in this range</td></tr>
              ) : data.po.suppliers.map((row) => (
                <tr key={row.supplier} className="border-t border-gray-100">
                  <th scope="row" className="px-4 py-2 text-left font-medium text-gray-800">
                    {row.supplier}
                    <span className="mt-0.5 block text-[11px] font-normal text-gray-500">{formatKg(row.poCount)} POs</span>
                  </th>
                  <td className="px-4 py-2 text-right tabular-nums text-gray-700">{formatKg(row.orderedKg)}</td>
                  <td className="px-4 py-2 text-right tabular-nums text-gray-700">{formatKg(row.outstandingKg)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </article>

      <article className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <header className="flex items-start justify-between gap-2 border-b border-gray-100 px-4 py-3">
          <div>
            <h3 className="text-sm font-semibold text-gray-900">Closing by yarn</h3>
            <p className="text-xs text-gray-500">
              {data.stock.to ? `Snapshot ${data.stock.to}` : "No snapshot in range"}
            </p>
          </div>
          <SectionInfo id="stockTable" />
        </header>
        <div className="max-h-80 overflow-auto">
          <table className="w-full text-sm">
            <caption className="sr-only">Yarns with the highest closing stock</caption>
            <thead className="sticky top-0 bg-gray-50 text-left text-xs text-gray-500">
              <tr>
                <th scope="col" className="px-4 py-2 font-medium">Yarn</th>
                <th scope="col" className="px-4 py-2 text-right font-medium">Closing</th>
                <th scope="col" className="px-4 py-2 text-right font-medium">Issued</th>
              </tr>
            </thead>
            <tbody>
              {data.stock.yarns.length === 0 ? (
                <tr><td colSpan={3} className="px-4 py-6 text-center text-gray-400">No stock rows</td></tr>
              ) : data.stock.yarns.map((row) => (
                <tr key={row.yarnName} className="border-t border-gray-100">
                  <th scope="row" className="px-4 py-2 text-left font-medium text-gray-800">{row.yarnName}</th>
                  <td className="px-4 py-2 text-right tabular-nums text-gray-700">{formatKg(row.balanceKg)}</td>
                  <td className="px-4 py-2 text-right tabular-nums text-gray-700">{formatKg(row.issuedKg)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </article>
    </section>
  );
}

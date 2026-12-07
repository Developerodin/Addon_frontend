"use client";

import React from "react";
import type { VendorReportsDashboard } from "@/shared/services/vendorReportsDashboardService";
import { formatInr, formatQty } from "./format";
import SectionInfo from "./SectionInfo";

interface SummaryTablesProps {
  data: VendorReportsDashboard;
}

/**
 * Tables under the charts: daily rows, top vendors, and the invoices still pending inward.
 */
export default function SummaryTables({ data }: SummaryTablesProps) {
  return (
    <section aria-labelledby="vendor-summary-tables-heading" className="grid grid-cols-1 gap-4 xl:grid-cols-3">
      <h2 id="vendor-summary-tables-heading" className="sr-only">
        Summary tables
      </h2>
      <article className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <header className="flex items-start justify-between gap-2 border-b border-gray-100 px-4 py-3">
          <div>
            <h3 className="text-sm font-semibold text-gray-900">Output by row</h3>
            <p className="text-xs text-gray-500">Vendor daily production summary</p>
          </div>
          <SectionInfo id="outputTable" />
        </header>
        <div className="max-h-80 overflow-auto">
          <table className="w-full text-sm">
            <caption className="sr-only">Vendor daily production rows inside the selected dates</caption>
            <thead className="sticky top-0 bg-gray-50 text-left text-xs text-gray-500">
              <tr>
                <th scope="col" className="px-4 py-2 font-medium">Row</th>
                <th scope="col" className="px-4 py-2 text-right font-medium">Pairs</th>
              </tr>
            </thead>
            <tbody>
              {data.daily.rows.length === 0 ? (
                <tr>
                  <td colSpan={2} className="px-4 py-6 text-center text-gray-400">No output rows</td>
                </tr>
              ) : (
                data.daily.rows.map((row) => (
                  <tr key={row.key} className="border-t border-gray-100">
                    <th scope="row" className="px-4 py-2 text-left font-medium text-gray-800">{row.label}</th>
                    <td className="px-4 py-2 text-right tabular-nums text-gray-700">{formatQty(row.total)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </article>

      <article className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <header className="flex items-start justify-between gap-2 border-b border-gray-100 px-4 py-3">
          <div>
            <h3 className="text-sm font-semibold text-gray-900">Vendors</h3>
            <p className="text-xs text-gray-500">Top 8 by invoice qty</p>
          </div>
          <SectionInfo id="vendorTable" />
        </header>
        <div className="max-h-80 overflow-auto">
          <table className="w-full text-sm">
            <caption className="sr-only">Top vendors by invoice quantity</caption>
            <thead className="sticky top-0 bg-gray-50 text-left text-xs text-gray-500">
              <tr>
                <th scope="col" className="px-4 py-2 font-medium">Vendor</th>
                <th scope="col" className="px-4 py-2 text-right font-medium">Invoice</th>
                <th scope="col" className="px-4 py-2 text-right font-medium">Pending</th>
              </tr>
            </thead>
            <tbody>
              {data.invoice.vendorsTop.length === 0 ? (
                <tr>
                  <td colSpan={3} className="px-4 py-6 text-center text-gray-400">No invoices in this range</td>
                </tr>
              ) : (
                data.invoice.vendorsTop.map((row) => (
                  <tr key={row.vendor} className="border-t border-gray-100">
                    <th scope="row" className="px-4 py-2 text-left font-medium text-gray-800">
                      {row.vendor}
                      <span className="mt-0.5 block text-[11px] font-normal text-gray-500">{formatInr(row.poValue)}</span>
                    </th>
                    <td className="px-4 py-2 text-right tabular-nums text-gray-700">{formatQty(row.invoiceQty)}</td>
                    <td className="px-4 py-2 text-right tabular-nums text-gray-700">{formatQty(row.pendingInward)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </article>

      <article className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <header className="flex items-start justify-between gap-2 border-b border-gray-100 px-4 py-3">
          <div>
            <h3 className="text-sm font-semibold text-gray-900">Highest pending inward</h3>
            <p className="text-xs text-gray-500">Top 8 invoices</p>
          </div>
          <SectionInfo id="pendingTable" />
        </header>
        <div className="max-h-80 overflow-auto">
          <table className="w-full text-sm">
            <caption className="sr-only">Invoices with the highest pending inward</caption>
            <thead className="sticky top-0 bg-gray-50 text-left text-xs text-gray-500">
              <tr>
                <th scope="col" className="px-4 py-2 font-medium">Invoice</th>
                <th scope="col" className="px-4 py-2 text-right font-medium">Qty</th>
                <th scope="col" className="px-4 py-2 text-right font-medium">Pending</th>
              </tr>
            </thead>
            <tbody>
              {data.invoice.pendingTop.length === 0 ? (
                <tr>
                  <td colSpan={3} className="px-4 py-6 text-center text-gray-400">No invoices in this range</td>
                </tr>
              ) : (
                data.invoice.pendingTop.map((row) => (
                  <tr key={`${row.poNumber}-${row.invoiceNo}`} className="border-t border-gray-100">
                    <th scope="row" className="px-4 py-2 text-left font-medium text-gray-800">
                      {row.invoiceNo || "—"}
                      <span className="mt-0.5 block text-[11px] font-normal text-gray-500">{row.vendor}</span>
                    </th>
                    <td className="px-4 py-2 text-right tabular-nums text-gray-700">{formatQty(row.invoiceQty)}</td>
                    <td className="px-4 py-2 text-right tabular-nums text-gray-700">{formatQty(row.pendingInward)}</td>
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

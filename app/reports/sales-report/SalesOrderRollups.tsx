"use client";

import React from "react";
import type { ReportTotals } from "./salesOrderReportModel";

/**
 * Totals for the orders inside the current filters. Dates and categories are filters, not lists.
 */
export default function SalesOrderRollups({ totals }: { totals: ReportTotals }) {
  const cards: Array<[string, number]> = [
    ["Orders", totals.orders],
    ["Quantity", totals.qty],
    ["Created", totals.created],
    ["Pick & pack", totals.pick],
    ["Scanning", totals.scan],
    ["Billing", totals.bill],
    ["Dispatch", totals.dispatch],
    ["Returns", totals.returns],
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-8 divide-x divide-y divide-gray-200 border border-gray-200 rounded overflow-hidden bg-white" aria-label="Report totals">
      {cards.map(([label, value]) => (
        <div key={label} className="px-3 py-2">
          <div className="text-[10px] font-bold uppercase tracking-wide text-gray-500">{label}</div>
          <div className="text-[15px] font-bold text-gray-900 tabular-nums">{value.toLocaleString("en-IN")}</div>
        </div>
      ))}
    </div>
  );
}

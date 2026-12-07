"use client";

import React from "react";
import { BarChartCard } from "@/shared/components/recharts";
import type { ArticleFloorRow } from "@/shared/services/articleReportsDashboardService";
import { formatQty, floorGroupLabel } from "./format";
import SectionInfo from "./SectionInfo";

interface FloorHoldingProps {
  floors: ArticleFloorRow[];
}

const NUM = "px-3 py-2 text-right font-medium whitespace-nowrap";
const NUM_CELL = "px-3 py-2 text-right tabular-nums whitespace-nowrap text-gray-900";

/**
 * Short axis label so "Secondary checking" does not clip the chart.
 * @param label Full floor name
 */
function shortFloor(label: string): string {
  if (label === "Secondary checking") return "Secondary";
  if (label === "Final checking") return "Final";
  if (label === "Re-boarding") return "Re-board";
  if (label === "Warehouse floor") return "Warehouse";
  return label;
}

/**
 * Which floor is holding pairs. The heading sits outside the grid.
 */
export default function FloorHolding({ floors }: FloorHoldingProps) {
  const rows = floors ?? [];
  const chartRows = rows.map((row) => ({
    floor: shortFloor(row.label),
    qty: row.qty,
  }));

  return (
    <section aria-labelledby="article-floors-heading" className="space-y-4">
      <div className="flex items-center gap-1">
        <h2 id="article-floors-heading" className="text-sm font-semibold text-gray-900">Floor holding</h2>
        <SectionInfo id="floors" />
      </div>
      <div className="grid grid-cols-1 items-stretch gap-4 xl:grid-cols-2">
        <BarChartCard
          title="Holding by floor"
          subtitle="Shop order, then dispatch and the warehouse floor."
          data={chartRows}
          xAxisKey="floor"
          height={280}
          className="h-full"
          dataKeys={[{ key: "qty", name: "Holding", color: "#06b6d4" }]}
          valueFormatter={(value) => formatQty(value)}
          headerExtra={<SectionInfo id="floors" />}
        />
        <article className="flex h-full min-w-0 flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <header className="border-b border-gray-100 px-4 py-3">
            <h3 className="text-sm font-semibold text-gray-900">Holding by floor</h3>
            <p className="text-xs text-gray-500">Summed once per article. This is not the Production KPI.</p>
          </header>
          <div className="min-h-[220px] flex-1 overflow-auto">
            <table className="w-full table-fixed text-sm">
              <caption className="sr-only">Pairs remaining on each production and QC floor</caption>
              <colgroup>
                <col className="w-[46%]" />
                <col className="w-[27%]" />
                <col className="w-[27%]" />
              </colgroup>
              <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="px-3 py-2 text-left font-medium">Floor</th>
                  <th className="px-3 py-2 text-left font-medium">Group</th>
                  <th className={NUM}>Holding</th>
                </tr>
              </thead>
              <tbody>
                {rows.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="px-3 py-8 text-center text-sm text-gray-500">No floor remaining.</td>
                  </tr>
                ) : (
                  rows.map((row) => (
                    <tr key={row.floor} className="border-t border-gray-100">
                      <td className="truncate px-3 py-2 font-medium text-gray-900">{row.label}</td>
                      <td className="px-3 py-2 text-gray-700">{floorGroupLabel(row.group)}</td>
                      <td className={NUM_CELL}>{formatQty(row.qty)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </article>
      </div>
    </section>
  );
}

"use client";

import React from "react";
import { BarChartCard, DonutChartCard } from "@/shared/components/recharts";
import { formatters } from "@/shared/components/recharts/chartConfig";
import type { ArticleReportsDashboard } from "@/shared/services/articleReportsDashboardService";
import { formatQty } from "./format";
import SectionInfo from "./SectionInfo";

interface ChartsSectionProps {
  data: ArticleReportsDashboard;
}

/**
 * Shortens a vendor name for the chart axis.
 * @param value Raw vendor name
 */
function clip(value: string): string {
  return value.length > 18 ? `${value.slice(0, 17)}…` : value;
}

/**
 * Pipeline split and the vendors holding the most open purchase-order quantity.
 */
export default function ChartsSection({ data }: ChartsSectionProps) {
  const totals = data.totals;
  const parts = [
    { name: "Warehouse", value: totals.warehouseStock, color: "#3b82f6" },
    { name: "QC pending", value: totals.qcPending, color: "#f59e0b" },
    { name: "Production", value: totals.productionStock, color: "#06b6d4" },
    { name: "In transit", value: totals.inTransit, color: "#f97316" },
    { name: "Vendor pending", value: totals.vendorPendingTotal, color: "#10b981" },
  ].filter((slice) => slice.value > 0);

  const vendors = data.vendors.map((row) => ({ vendor: clip(row.name), qty: row.qty }));

  return (
    <section aria-labelledby="article-charts-heading" className="space-y-4">
      <h2 id="article-charts-heading" className="text-sm font-semibold text-gray-900">Charts</h2>
      <div className="grid grid-cols-1 items-stretch gap-4 xl:grid-cols-2">
        <DonutChartCard
          title="Pipeline"
          subtitle="The five parts. Order quantity is not included. Zero parts are left off."
          data={parts}
          height={280}
          className="h-full"
          valueFormatter={formatters.number}
          headerExtra={<SectionInfo id="pipelineChart" />}
        />
        <BarChartCard
          title="Largest vendors"
          subtitle="Open purchase-order quantity"
          data={vendors}
          xAxisKey="vendor"
          height={280}
          className="h-full"
          dataKeys={[{ key: "qty", name: "Pending", color: "#10b981" }]}
          valueFormatter={(value) => formatQty(value)}
          headerExtra={<SectionInfo id="vendorChart" />}
        />
      </div>
    </section>
  );
}

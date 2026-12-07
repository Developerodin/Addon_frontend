"use client";

import React from "react";
import { BarChartCard, DonutChartCard } from "@/shared/components/recharts";
import { formatters } from "@/shared/components/recharts/chartConfig";
import type { SalesReportsDashboard } from "@/shared/services/salesReportsDashboardService";
import { formatAxisDate, formatQty } from "./format";
import SectionInfo from "./SectionInfo";

interface ChartsSectionProps {
  data: SalesReportsDashboard;
}

const STAGE_LABEL: Record<string, string> = {
  created: "Created",
  pick: "Pick & pack",
  scan: "Scanning",
  bill: "Billing",
  dispatch: "Dispatch",
  cancelled: "Cancelled",
};

const STAGE_COLOR: Record<string, string> = {
  created: "#64748b",
  pick: "#f59e0b",
  scan: "#06b6d4",
  bill: "#f97316",
  dispatch: "#10b981",
  cancelled: "#ef4444",
};

/**
 * Shortens a chart label.
 * @param value Raw name
 */
function clip(value: string): string {
  return value.length > 18 ? `${value.slice(0, 17)}…` : value;
}

/**
 * Pipeline, client type, category, and daily order charts.
 */
export default function ChartsSection({ data }: ChartsSectionProps) {
  const sales = data.sales;
  const stages = (["created", "pick", "scan", "bill", "dispatch", "cancelled"] as const)
    .map((key) => ({ name: STAGE_LABEL[key], value: sales[key], color: STAGE_COLOR[key] }))
    .filter((slice) => slice.value > 0);

  const types = sales.byType.map((row) => ({ type: clip(row.name), qty: row.qty }));
  const categories = sales.byCategory.map((row) => ({ category: clip(row.name), qty: row.qty }));
  const daily = sales.daily.map((row) => ({ day: formatAxisDate(row.date), orders: row.orders }));

  return (
    <section aria-labelledby="sales-charts-heading" className="space-y-4">
      <h2 id="sales-charts-heading" className="text-sm font-semibold text-gray-900">Charts</h2>
      <div className="grid grid-cols-1 items-stretch gap-4 xl:grid-cols-2">
        <DonutChartCard
          title="Pipeline"
          subtitle="Orders in each stage. Zero stages are left off."
          data={stages}
          height={280}
          className="h-full"
          valueFormatter={formatters.number}
          headerExtra={<SectionInfo id="pipelineChart" />}
        />
        <BarChartCard
          title="Orders by client type"
          subtitle="Ordered quantity"
          data={types}
          xAxisKey="type"
          height={280}
          className="h-full"
          dataKeys={[{ key: "qty", name: "Qty", color: "#3b82f6" }]}
          valueFormatter={(value) => formatQty(value)}
          headerExtra={<SectionInfo id="typeChart" />}
        />
        <BarChartCard
          title="Categories"
          subtitle="Quantity. An order in two categories counts on both."
          data={categories}
          xAxisKey="category"
          height={280}
          className="h-full"
          dataKeys={[{ key: "qty", name: "Qty", color: "#7c3aed" }]}
          valueFormatter={(value) => formatQty(value)}
          headerExtra={<SectionInfo id="categoryChart" />}
        />
        <BarChartCard
          title="Orders by day"
          subtitle="IST days that have an order"
          data={daily}
          xAxisKey="day"
          height={280}
          className="h-full"
          dataKeys={[{ key: "orders", name: "Orders", color: "#0f766e" }]}
          valueFormatter={(value) => formatQty(value)}
          headerExtra={<SectionInfo id="dailyChart" />}
        />
      </div>
    </section>
  );
}

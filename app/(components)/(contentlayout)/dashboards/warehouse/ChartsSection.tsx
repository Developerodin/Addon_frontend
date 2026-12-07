"use client";

import React from "react";
import { BarChartCard, DonutChartCard } from "@/shared/components/recharts";
import { formatters } from "@/shared/components/recharts/chartConfig";
import type { WarehouseReportsDashboard } from "@/shared/services/warehouseReportsDashboardService";
import { formatAxisDate, formatQty, labelize } from "./format";
import SectionInfo from "./SectionInfo";

interface ChartsSectionProps {
  data: WarehouseReportsDashboard;
}

/**
 * Shortens a chart label.
 * @param value Raw name
 */
function clip(value: string): string {
  const text = labelize(value);
  return text.length > 18 ? `${text.slice(0, 17)}…` : text;
}

/**
 * Charts for stock, inward, fulfilment, and returns.
 */
export default function ChartsSection({ data }: ChartsSectionProps) {
  const stockSlices = [
    { name: "Available", value: data.stock.available, color: "#10b981" },
    { name: "Blocked", value: data.stock.blocked, color: "#f59e0b" },
    { name: "Damaged", value: data.stock.damaged, color: "#ef4444" },
  ].filter((slice) => slice.value > 0);

  const sources = data.inward.bySource
    .filter((row) => row.receivedQty > 0)
    .map((row) => ({ name: labelize(row.name), value: row.receivedQty }));

  const daily = data.inward.daily.map((row) => ({
    day: formatAxisDate(row.date),
    received: row.receivedQty,
  }));

  const buckets = [
    { name: "Pending", value: data.fulfilment.pending, color: "#f59e0b" },
    { name: "Fulfilled", value: data.fulfilment.fulfilled, color: "#10b981" },
    { name: "Cancelled", value: data.fulfilment.cancelled, color: "#ef4444" },
  ].filter((slice) => slice.value > 0);

  const types = data.fulfilment.byType.map((row) => ({
    type: clip(row.name),
    qty: row.qty,
  }));

  const reasons = data.returns.byReason.map((row) => ({
    reason: clip(row.name),
    count: row.count,
  }));

  return (
    <section aria-labelledby="warehouse-charts-heading" className="space-y-4">
      <h2 id="warehouse-charts-heading" className="text-sm font-semibold text-gray-900">Charts</h2>
      <div className="grid grid-cols-1 items-stretch gap-4 xl:grid-cols-2">
        <DonutChartCard
          title="Where the stock is"
          subtitle="Live. Damaged is shown only when it is above zero."
          data={stockSlices}
          height={280}
          className="h-full"
          valueFormatter={formatters.number}
          headerExtra={<SectionInfo id="stockChart" />}
        />
        <DonutChartCard
          title="Inward by source"
          subtitle="Received quantity"
          data={sources}
          height={280}
          className="h-full"
          valueFormatter={formatters.number}
          headerExtra={<SectionInfo id="sourceChart" />}
        />
        <BarChartCard
          title="Received by day"
          subtitle="IST days that had an inward line"
          data={daily}
          xAxisKey="day"
          height={280}
          className="h-full"
          dataKeys={[{ key: "received", name: "Received", color: "#06b6d4" }]}
          valueFormatter={(value) => formatQty(value)}
          headerExtra={<SectionInfo id="dailyChart" />}
        />
        <DonutChartCard
          title="Fulfilment mix"
          subtitle="Pending, fulfilled, and cancelled orders"
          data={buckets}
          height={280}
          className="h-full"
          valueFormatter={formatters.number}
          headerExtra={<SectionInfo id="bucketChart" />}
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
          title="Return reasons"
          subtitle="One count per return"
          data={reasons}
          xAxisKey="reason"
          height={280}
          className="h-full"
          dataKeys={[{ key: "count", name: "Returns", color: "#e11d48" }]}
          valueFormatter={(value) => formatQty(value)}
          headerExtra={<SectionInfo id="reasonChart" />}
        />
      </div>
    </section>
  );
}

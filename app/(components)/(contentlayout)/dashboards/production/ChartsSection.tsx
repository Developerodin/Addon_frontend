"use client";

import React from "react";
import { AreaChartCard, BarChartCard, DonutChartCard } from "@/shared/components/recharts";
import { formatters } from "@/shared/components/recharts/chartConfig";
import type { NameCount, ProductionReportsDashboard } from "@/shared/services/productionReportsDashboardService";
import { formatAxisDate } from "./dates";
import SectionInfo from "./SectionInfo";

interface ChartsSectionProps {
  data: ProductionReportsDashboard;
}

const STATUS_COLOR: Record<string, string> = {
  Pending: "#f59e0b",
  "In Progress": "#3b82f6",
  Completed: "#10b981",
  "On Hold": "#ef4444",
  Cancelled: "#9ca3af",
  "Short Close": "#f97316",
  Urgent: "#ef4444",
  High: "#f97316",
  Medium: "#f59e0b",
  Low: "#10b981",
  Active: "#10b981",
  Idle: "#94a3b8",
  "Under Maintenance": "#f59e0b",
};

const FLOOR_SHORT: Record<string, string> = {
  "Secondary Checking": "Sec. Check",
  "Final Checking": "Final Check",
  "Ready For Dispatch": "Dispatch",
  "Rosso / Linking": "Rosso",
};

/**
 * Paints known status names; everything else keeps the chart palette.
 * @param rows Name/count slices
 */
function withStatusColor(rows: NameCount[]) {
  return rows.map((row) => ({ ...row, color: STATUS_COLOR[row.name] }));
}

/**
 * Charts for every production report: output, backlog, mix, needles, and stock.
 */
export default function ChartsSection({ data }: ChartsSectionProps) {
  const floorBars = data.backlog.floors.map((floor) => ({
    floor: FLOOR_SHORT[floor.label] || floor.label,
    pending: floor.pending,
    upcoming: floor.upcoming,
  }));

  const knitSlices = [
    { name: "On machine", value: data.orderSummary.onMachine, color: "#3b82f6" },
    { name: "Unplanned", value: data.orderSummary.unplanned, color: "#f59e0b" },
    { name: "Short close", value: data.orderSummary.shortClosed, color: "#f97316" },
    { name: "Closed on machine", value: data.orderSummary.closedOnMachine, color: "#94a3b8" },
    { name: "On hold", value: data.orderSummary.onHold, color: "#ef4444" },
  ];

  const coreSlices = [
    { name: "Warehouse", value: data.core.warehouseOnHand, color: "#64748b" },
    { name: "Inward pending", value: data.core.inwardPending, color: "#8b5cf6" },
    { name: "In transit", value: data.core.inTransit, color: "#06b6d4" },
    { name: "Vendor pending", value: data.core.vendorPending, color: "#10b981" },
  ];

  return (
    <section aria-labelledby="production-charts-heading" className="space-y-4">
      <h2 id="production-charts-heading" className="text-sm font-semibold text-gray-900">
        Charts
      </h2>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <AreaChartCard
          title="Daily output"
          subtitle="Floor transfers, M1, and M2/M3/M4 inside the date range"
          data={data.daily.series}
          xAxisKey="date"
          stacked
          height={300}
          xAxisFormatter={formatAxisDate}
          valueFormatter={formatters.number}
          headerExtra={<SectionInfo id="dailyOutput" />}
          dataKeys={[
            { key: "floor", name: "Floor output", color: "#8b5cf6", stackId: "out" },
            { key: "m1", name: "M1", color: "#10b981", stackId: "out" },
            { key: "defect", name: "M2 / M3 / M4", color: "#ef4444", stackId: "out" },
          ]}
        />
        <AreaChartCard
          title="Backlog trend"
          subtitle="Pending pairs by day. Upcoming is live for today only."
          data={data.backlog.series}
          xAxisKey="date"
          height={300}
          xAxisFormatter={formatAxisDate}
          valueFormatter={formatters.number}
          headerExtra={<SectionInfo id="backlogTrend" />}
          dataKeys={[
            { key: "total", name: "Pending", color: "#e11d48" },
            { key: "upcoming", name: "Upcoming", color: "#f59e0b" },
          ]}
        />
        <DonutChartCard
          title="Order status"
          subtitle="Live mix from Order Tracker"
          headerExtra={<SectionInfo id="orderStatus" />}
          data={withStatusColor(data.orderTracker.byStatus)}
          valueFormatter={formatters.number}
        />
        <DonutChartCard
          title="Order priority"
          subtitle="Live mix from Order Tracker"
          headerExtra={<SectionInfo id="orderPriority" />}
          data={withStatusColor(data.orderTracker.byPriority)}
          valueFormatter={formatters.number}
        />
        <DonutChartCard
          title="Knit pending split"
          subtitle="Same buckets as Production order summary and Needle Wise"
          headerExtra={<SectionInfo id="knitSplit" />}
          data={knitSlices}
          valueFormatter={formatters.number}
        />
        <DonutChartCard
          title="Core position"
          subtitle="Warehouse on-hand, inward, in transit, vendor PO pending"
          headerExtra={<SectionInfo id="corePosition" />}
          data={coreSlices}
          valueFormatter={formatters.number}
        />
        <BarChartCard
          title="Backlog by floor"
          subtitle="Pending now, plus upcoming containers"
          data={floorBars}
          xAxisKey="floor"
          layout="vertical"
          stacked
          height={380}
          valueFormatter={formatters.number}
          headerExtra={<SectionInfo id="backlogByFloor" />}
          dataKeys={[
            { key: "pending", name: "Pending", color: "#e11d48", stackId: "floor" },
            { key: "upcoming", name: "Upcoming", color: "#f59e0b", stackId: "floor" },
          ]}
        />
        <BarChartCard
          title="Needle-wise on machine"
          subtitle="Pairs sitting on a live knitting queue"
          headerExtra={<SectionInfo id="needleChart" />}
          data={data.needle.byNeedle}
          xAxisKey="needle"
          layout="vertical"
          height={380}
          valueFormatter={formatters.number}
          dataKeys={[{ key: "qty", name: "Pairs", color: "#7c3aed" }]}
        />
        <DonutChartCard
          title="Machine status"
          subtitle="Catalog status behind Advanced Planning"
          headerExtra={<SectionInfo id="machineStatus" />}
          data={withStatusColor(data.planning.byStatus)}
          valueFormatter={formatters.number}
        />
        <BarChartCard
          title="Vendor PO pending"
          subtitle="Open purchase-order balance, same source as Core Report"
          headerExtra={<SectionInfo id="vendorPending" />}
          data={data.core.vendors.map((row) => ({
            ...row,
            vendor: row.vendor.length > 18 ? `${row.vendor.slice(0, 17)}…` : row.vendor,
          }))}
          xAxisKey="vendor"
          layout="vertical"
          height={320}
          valueFormatter={formatters.number}
          dataKeys={[{ key: "qty", name: "Pending", color: "#0d9488" }]}
        />
      </div>
      {data.daily.warnings.length > 0 ? (
        <ul className="space-y-1 text-xs text-amber-800" aria-label="Daily production notes">
          {data.daily.warnings.map((warning) => (
            <li key={warning}>{warning}</li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}

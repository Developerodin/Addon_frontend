"use client";

import React from "react";
import { AreaChartCard, BarChartCard, DonutChartCard } from "@/shared/components/recharts";
import { formatters } from "@/shared/components/recharts/chartConfig";
import type { VendorReportsDashboard } from "@/shared/services/vendorReportsDashboardService";
import { formatAxisDate } from "./format";
import SectionInfo from "./SectionInfo";

interface ChartsSectionProps {
  data: VendorReportsDashboard;
}

const QUALITY_COLOR: Record<string, string> = {
  M1: "#10b981",
  M2: "#f59e0b",
  M3: "#f97316",
  VM4: "#8b5cf6",
  M4: "#ef4444",
};

/**
 * Charts for the vendor daily summary and Vendor Report.
 */
export default function ChartsSection({ data }: ChartsSectionProps) {
  const rowBars = data.daily.rows
    .filter((row) => row.total > 0)
    .map((row) => ({ row: row.label, qty: row.total }));

  const quality = data.invoice.quality.map((slice) => ({
    ...slice,
    color: QUALITY_COLOR[slice.name],
  }));

  return (
    <section aria-labelledby="vendor-charts-heading" className="space-y-4">
      <h2 id="vendor-charts-heading" className="text-sm font-semibold text-gray-900">
        Charts
      </h2>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <AreaChartCard
          title="Daily output"
          subtitle="Transfers, M1, and defects inside the date range"
          data={data.daily.series}
          xAxisKey="date"
          stacked
          height={300}
          xAxisFormatter={formatAxisDate}
          valueFormatter={formatters.number}
          headerExtra={<SectionInfo id="dailyOutput" />}
          dataKeys={[
            { key: "floor", name: "Floor transfers", color: "#8b5cf6", stackId: "out" },
            { key: "m1", name: "M1", color: "#10b981", stackId: "out" },
            { key: "defect", name: "Defects", color: "#ef4444", stackId: "out" },
          ]}
        />
        <BarChartCard
          title="Output by row"
          subtitle="Vendor daily production summary, totaled for the window"
          data={rowBars}
          xAxisKey="row"
          layout="vertical"
          height={320}
          valueFormatter={formatters.number}
          headerExtra={<SectionInfo id="outputByRowChart" />}
          dataKeys={[{ key: "qty", name: "Pairs", color: "#7c3aed" }]}
        />
        <DonutChartCard
          title="Quality on hand"
          subtitle="Current M1–M4 on the Vendor Report lots"
          data={quality}
          height={300}
          valueFormatter={formatters.number}
          headerExtra={<SectionInfo id="qualityOnHand" />}
        />
        <BarChartCard
          title="Top vendors"
          subtitle="Invoice qty, warehouse transfer, and pending inward"
          data={data.invoice.vendorChart}
          xAxisKey="vendor"
          height={300}
          valueFormatter={formatters.number}
          headerExtra={<SectionInfo id="vendorBars" />}
          dataKeys={[
            { key: "invoiceQty", name: "Invoice qty", color: "#3b82f6" },
            { key: "stnQty", name: "WH transfer", color: "#06b6d4" },
            { key: "pendingInward", name: "Pending inward", color: "#f59e0b" },
          ]}
        />
      </div>
    </section>
  );
}

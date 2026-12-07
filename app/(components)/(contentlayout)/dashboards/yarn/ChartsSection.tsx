"use client";

import React from "react";
import { BarChartCard, DonutChartCard } from "@/shared/components/recharts";
import { formatters } from "@/shared/components/recharts/chartConfig";
import type { YarnReportsDashboard } from "@/shared/services/yarnReportsDashboardService";
import { formatKg, labelize } from "./format";
import SectionInfo from "./SectionInfo";

interface ChartsSectionProps {
  data: YarnReportsDashboard;
}

const STATUS_COLOR: Record<string, string> = {
  submitted_to_supplier: "#3b82f6",
  in_transit: "#06b6d4",
  goods_partially_received: "#f59e0b",
  goods_received: "#10b981",
  qc_pending: "#f97316",
  po_accepted: "#059669",
  po_rejected: "#ef4444",
};

/**
 * Charts for live stock, yarn demand, purchase orders, movements, and the stock report.
 */
export default function ChartsSection({ data }: ChartsSectionProps) {
  const buckets = [
    { name: "Long term", value: data.inventory.longTermKg, color: "#7c3aed" },
    { name: "Short term", value: data.inventory.shortTermKg, color: "#06b6d4" },
    { name: "Unallocated", value: data.inventory.unallocatedKg, color: "#f59e0b" },
  ].filter((slice) => slice.value > 0);

  const demandBars = data.demand.yarns.map((row) => ({
    yarn: row.yarnName.length > 18 ? `${row.yarnName.slice(0, 17)}…` : row.yarnName,
    outstandingKg: row.outstandingKg,
  }));

  const statuses = data.po.byStatus.map((row) => ({
    name: labelize(row.name),
    value: row.value,
    color: STATUS_COLOR[row.name],
  }));

  const movements = data.transactions.byType.map((row) => ({
    type: labelize(row.transactionType),
    kg: row.kg,
  }));

  const stockBars = [
    { step: "Opening", kg: data.stock.openingKg },
    { step: "Purchase", kg: data.stock.purKg },
    { step: "Pur. return", kg: data.stock.purRetKg },
    { step: "Issued", kg: data.stock.issuedKg },
    { step: "Returned", kg: data.stock.returnedKg },
    { step: "Closing", kg: data.stock.closingKg },
  ];

  return (
    <section aria-labelledby="yarn-charts-heading" className="space-y-4">
      <h2 id="yarn-charts-heading" className="text-sm font-semibold text-gray-900">Charts</h2>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <DonutChartCard
          title="Where the yarn is"
          subtitle="Live inventory. These three buckets are on hand."
          data={buckets}
          height={300}
          valueFormatter={formatters.number}
          headerExtra={<SectionInfo id="inventoryChart" />}
        />
        <BarChartCard
          title="Top yarn demand"
          subtitle="Outstanding kg still to issue"
          data={demandBars}
          xAxisKey="yarn"
          layout="vertical"
          height={320}
          valueFormatter={(value) => formatKg(value)}
          headerExtra={<SectionInfo id="demandChart" />}
          dataKeys={[{ key: "outstandingKg", name: "Outstanding kg", color: "#d97706" }]}
        />
        <DonutChartCard
          title="PO status"
          subtitle="Purchase orders created in the window"
          data={statuses}
          height={300}
          valueFormatter={formatters.number}
          headerExtra={<SectionInfo id="poStatus" />}
        />
        <BarChartCard
          title="Top suppliers"
          subtitle="Ordered vs accepted receipts"
          data={data.po.supplierChart}
          xAxisKey="supplier"
          height={300}
          valueFormatter={(value) => formatKg(value)}
          headerExtra={<SectionInfo id="supplierChart" />}
          dataKeys={[
            { key: "orderedKg", name: "Ordered", color: "#3b82f6" },
            { key: "receivedKg", name: "Received", color: "#10b981" },
          ]}
        />
        <BarChartCard
          title="Movements"
          subtitle="Transaction net weight by type"
          data={movements}
          xAxisKey="type"
          layout="vertical"
          height={320}
          valueFormatter={(value) => formatKg(value)}
          headerExtra={<SectionInfo id="transactionChart" />}
          dataKeys={[{ key: "kg", name: "kg", color: "#7c3aed" }]}
        />
        <BarChartCard
          title="Stock movement"
          subtitle={data.stock.clamped ? `Closing snapshot ${data.stock.to}` : "Yarn stock report totals"}
          data={stockBars}
          xAxisKey="step"
          height={300}
          valueFormatter={(value) => formatKg(value)}
          headerExtra={<SectionInfo id="stockChart" />}
          dataKeys={[{ key: "kg", name: "kg", color: "#0f766e" }]}
        />
      </div>
    </section>
  );
}

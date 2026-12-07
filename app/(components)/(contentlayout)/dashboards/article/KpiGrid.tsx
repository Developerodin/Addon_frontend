"use client";

import Link from "next/link";
import React from "react";
import type { ArticleReportsDashboard } from "@/shared/services/articleReportsDashboardService";
import { formatQty } from "./format";
import SectionInfo from "./SectionInfo";
import type { SectionInfoId } from "./sectionInfoCopy";

interface KpiGridProps {
  data: ArticleReportsDashboard | null;
  loading: boolean;
}

interface KpiItem {
  label: string;
  value: string;
  hint: string;
  accent: string;
  info: SectionInfoId;
}

/**
 * The eight header numbers from the Article reports footer.
 * @param data Dashboard payload
 */
function kpiItems(data: ArticleReportsDashboard): KpiItem[] {
  const totals = data.totals;
  return [
    { label: "Pipeline", value: formatQty(totals.pipeline), hint: "Five sources, not order qty", accent: "border-l-violet-500", info: "pipeline" },
    { label: "Warehouse", value: formatQty(totals.warehouseStock), hint: "Finished goods", accent: "border-l-blue-500", info: "warehouse" },
    { label: "QC pending", value: formatQty(totals.qcPending), hint: "Checking floors", accent: "border-l-amber-500", info: "qc" },
    { label: "Production", value: formatQty(totals.productionStock), hint: "Floor remaining", accent: "border-l-cyan-500", info: "production" },
    { label: "In transit", value: formatQty(totals.inTransit), hint: "Vendor in transit", accent: "border-l-orange-500", info: "transit" },
    { label: "Vendor pending", value: formatQty(totals.vendorPendingTotal), hint: "Open PO quantity", accent: "border-l-emerald-500", info: "vendor" },
    { label: "Orders", value: formatQty(totals.orderCount), hint: "Open production orders", accent: "border-l-slate-500", info: "orders" },
    { label: "Order qty", value: formatQty(totals.orderPlannedQty), hint: "Not inside pipeline", accent: "border-l-rose-500", info: "orderQty" },
  ];
}

/**
 * Headline KPI cards. Each one opens Article reports.
 */
export default function KpiGrid({ data, loading }: KpiGridProps) {
  if (loading && !data) {
    return (
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-8" aria-busy="true" aria-label="Loading article KPIs">
        {Array.from({ length: 8 }).map((_, index) => (
          <li key={index} className="h-24 animate-pulse rounded-xl border border-gray-200 bg-gray-100" />
        ))}
      </ul>
    );
  }
  if (!data) return null;

  return (
    <ul className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-8" aria-label="Article report KPIs">
      {kpiItems(data).map((item) => (
        <li key={item.label} className={`relative h-full rounded-xl border border-gray-200 border-l-4 bg-white shadow-sm ${item.accent}`}>
          <div className="absolute right-1.5 top-1.5">
            <SectionInfo id={item.info} />
          </div>
          <Link href="/reports/article-reports" className="block h-full p-3 pr-8 hover:bg-violet-50/40">
            <p className="text-[11px] font-medium uppercase tracking-wide text-gray-500">{item.label}</p>
            <p className="mt-1 text-lg font-semibold tabular-nums text-gray-900">{item.value}</p>
            <p className="mt-1 truncate text-[11px] text-gray-500">{item.hint}</p>
          </Link>
        </li>
      ))}
    </ul>
  );
}

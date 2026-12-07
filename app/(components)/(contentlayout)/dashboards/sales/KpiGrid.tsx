"use client";

import Link from "next/link";
import React from "react";
import type { SalesReportsDashboard } from "@/shared/services/salesReportsDashboardService";
import { formatQty } from "./format";
import SectionInfo from "./SectionInfo";
import type { SectionInfoId } from "./sectionInfoCopy";

interface KpiGridProps {
  data: SalesReportsDashboard | null;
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
 * The eight header numbers from the Sales and order report.
 * @param data Dashboard payload
 */
function kpiItems(data: SalesReportsDashboard): KpiItem[] {
  const sales = data.sales;
  return [
    { label: "Orders", value: formatQty(sales.orders), hint: `${formatQty(sales.cancelled)} cancelled`, accent: "border-l-violet-500", info: "orders" },
    { label: "Quantity", value: formatQty(sales.qty), hint: "Line quantities", accent: "border-l-blue-500", info: "quantity" },
    { label: "Created", value: formatQty(sales.created), hint: "Not in pick yet", accent: "border-l-slate-500", info: "created" },
    { label: "Pick & pack", value: formatQty(sales.pick), hint: "Picking through packing", accent: "border-l-amber-500", info: "pick" },
    { label: "Scanning", value: formatQty(sales.scan), hint: "In scanning", accent: "border-l-cyan-500", info: "scan" },
    { label: "Billing", value: formatQty(sales.bill), hint: "Sent or billed", accent: "border-l-orange-500", info: "bill" },
    { label: "Dispatch", value: formatQty(sales.dispatch), hint: "Ready, sent, or delivered", accent: "border-l-emerald-500", info: "dispatch" },
    { label: "Returns", value: formatQty(sales.withReturns), hint: "Orders with a return", accent: "border-l-rose-500", info: "returns" },
  ];
}

/**
 * Headline KPI cards. Each one opens the Sales and order report.
 */
export default function KpiGrid({ data, loading }: KpiGridProps) {
  if (loading && !data) {
    return (
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-8" aria-busy="true" aria-label="Loading sales KPIs">
        {Array.from({ length: 8 }).map((_, index) => (
          <li key={index} className="h-24 animate-pulse rounded-xl border border-gray-200 bg-gray-100" />
        ))}
      </ul>
    );
  }
  if (!data) return null;

  return (
    <ul className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-8" aria-label="Sales and order KPIs">
      {kpiItems(data).map((item) => (
        <li key={item.label} className={`relative h-full rounded-xl border border-gray-200 border-l-4 bg-white shadow-sm ${item.accent}`}>
          <div className="absolute right-1.5 top-1.5">
            <SectionInfo id={item.info} />
          </div>
          <Link href="/reports/sales-report" className="block h-full p-3 pr-8 hover:bg-violet-50/40">
            <p className="text-[11px] font-medium uppercase tracking-wide text-gray-500">{item.label}</p>
            <p className="mt-1 text-lg font-semibold tabular-nums text-gray-900">{item.value}</p>
            <p className="mt-1 truncate text-[11px] text-gray-500">{item.hint}</p>
          </Link>
        </li>
      ))}
    </ul>
  );
}

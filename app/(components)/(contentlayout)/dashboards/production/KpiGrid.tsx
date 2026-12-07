"use client";

import Link from "next/link";
import React from "react";
import type { ProductionReportsDashboard } from "@/shared/services/productionReportsDashboardService";
import { formatQty } from "./dates";
import SectionInfo from "./SectionInfo";
import type { SectionInfoId } from "./sectionInfoCopy";

interface KpiGridProps {
  data: ProductionReportsDashboard | null;
  loading: boolean;
}

interface KpiItem {
  label: string;
  value: number;
  hint: string;
  href: string;
  accent: string;
  info: SectionInfoId;
}

/**
 * Builds the eight headline numbers from the summary payload.
 * @param data Dashboard payload
 */
function kpiItems(data: ProductionReportsDashboard): KpiItem[] {
  return [
    {
      label: "Open orders",
      value: data.orderTracker.open,
      hint: `${formatQty(data.orderTracker.total)} on the tracker`,
      href: "/reports/order-tracker",
      accent: "border-l-violet-500",
      info: "openOrders",
    },
    {
      label: "Opened in range",
      value: data.orderTracker.openedInRange,
      hint: "New production orders",
      href: "/reports/order-tracker",
      accent: "border-l-indigo-500",
      info: "openedInRange",
    },
    {
      label: "Knit pending",
      value: data.orderSummary.pendingQty,
      hint: "On machine + unplanned",
      href: "/reports/production-order-summary",
      accent: "border-l-blue-500",
      info: "knitPending",
    },
    {
      label: "On machine",
      value: data.orderSummary.onMachine,
      hint: `${formatQty(data.needle.needleCount)} needles`,
      href: "/reports/needle-wise-planning",
      accent: "border-l-cyan-500",
      info: "onMachine",
    },
    {
      label: "Needs planning",
      value: data.orderSummary.unplanned,
      hint: `${formatQty(data.orderSummary.articleCounts.unplanned)} articles`,
      href: "/reports/advanced-planning",
      accent: "border-l-amber-500",
      info: "needsPlanning",
    },
    {
      label: "Output in range",
      value: data.daily.grandTotal,
      hint: `${formatQty(data.daily.todayTotal)} today`,
      href: "/reports/daily-production-summary",
      accent: "border-l-emerald-500",
      info: "outputInRange",
    },
    {
      label: "Backlog now",
      value: data.backlog.total,
      hint: data.backlog.asOfDate
        ? `${formatQty(data.backlog.upcomingTotal)} upcoming`
        : "Today is outside the range",
      href: "/reports/backlog-report",
      accent: "border-l-rose-500",
      info: "backlogNow",
    },
    {
      label: "Warehouse",
      value: data.core.warehouseOnHand,
      hint: "On-hand pairs",
      href: "/reports/core-report",
      accent: "border-l-slate-500",
      info: "warehouse",
    },
  ];
}

/**
 * Headline KPI cards. Each card opens the report it was taken from.
 */
export default function KpiGrid({ data, loading }: KpiGridProps) {
  if (loading && !data) {
    return (
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-8" aria-busy="true" aria-label="Loading KPIs">
        {Array.from({ length: 8 }).map((_, index) => (
          <li key={index} className="h-24 animate-pulse rounded-xl border border-gray-200 bg-gray-100" />
        ))}
      </ul>
    );
  }

  if (!data) return null;

  return (
    <ul className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-8" aria-label="Production KPIs">
      {kpiItems(data).map((item) => (
        <li key={item.label} className={`relative h-full rounded-xl border border-gray-200 border-l-4 bg-white shadow-sm ${item.accent}`}>
          <div className="absolute right-1.5 top-1.5">
            <SectionInfo id={item.info} />
          </div>
          <Link href={item.href} className="block h-full p-3 pr-8 hover:bg-violet-50/40">
            <p className="text-[11px] font-medium uppercase tracking-wide text-gray-500">{item.label}</p>
            <p className="mt-1 text-xl font-semibold tabular-nums text-gray-900">{formatQty(item.value)}</p>
            <p className="mt-1 text-[11px] text-gray-500">{item.hint}</p>
          </Link>
        </li>
      ))}
    </ul>
  );
}

"use client";

import Link from "next/link";
import React from "react";
import type { YarnReportsDashboard } from "@/shared/services/yarnReportsDashboardService";
import { formatKg } from "./format";
import SectionInfo from "./SectionInfo";
import type { SectionInfoId } from "./sectionInfoCopy";

interface KpiGridProps {
  data: YarnReportsDashboard | null;
  loading: boolean;
}

interface KpiItem {
  label: string;
  value: string;
  hint: string;
  href: string;
  accent: string;
  info: SectionInfoId;
}

/**
 * Builds the eight headline numbers from the five yarn reports.
 * @param data Dashboard payload
 */
function kpiItems(data: YarnReportsDashboard): KpiItem[] {
  const { inventory, demand, po, transactions } = data;
  return [
    {
      label: "On hand",
      value: formatKg(inventory.onHandKg),
      hint: `${formatKg(inventory.longTermKg)} long term`,
      href: "/yarn-management/dashboard",
      accent: "border-l-violet-500",
      info: "onHand",
    },
    {
      label: "Short term",
      value: formatKg(inventory.shortTermKg),
      hint: `${formatKg(inventory.shortTermCones)} cones`,
      href: "/yarn-management/dashboard",
      accent: "border-l-cyan-500",
      info: "shortTerm",
    },
    {
      label: "Demand outstanding",
      value: formatKg(demand.outstandingKg),
      hint: `${formatKg(demand.pendingLines)} queue lines`,
      href: "/reports/yarn-demand",
      accent: "border-l-amber-500",
      info: "demandOutstanding",
    },
    {
      label: "Short on ST",
      value: formatKg(demand.shortOnSt),
      hint: `${formatKg(demand.yarnCount)} yarns in demand`,
      href: "/reports/yarn-demand",
      accent: "border-l-rose-500",
      info: "shortOnSt",
    },
    {
      label: "Ordered",
      value: formatKg(po.orderedKg),
      hint: `${formatKg(po.poCount)} POs`,
      href: "/yarn-management/dashboard/analytics?tab=purchase-orders",
      accent: "border-l-blue-500",
      info: "ordered",
    },
    {
      label: "Received",
      value: formatKg(po.receivedKg),
      hint: `${formatKg(po.rejectedKg)} rejected`,
      href: "/yarn-management/dashboard/analytics?tab=purchase-orders",
      accent: "border-l-emerald-500",
      info: "received",
    },
    {
      label: "PO outstanding",
      value: formatKg(po.outstandingKg),
      hint: `${formatKg(po.qcPending)} in QC`,
      href: "/yarn-management/dashboard/analytics?tab=purchase-orders",
      accent: "border-l-orange-500",
      info: "poOutstanding",
    },
    {
      label: "Issued",
      value: formatKg(transactions.issuedKg),
      hint: "Knitting, linking, sampling",
      href: "/yarn-management/dashboard/analytics?tab=yarn",
      accent: "border-l-slate-500",
      info: "issued",
    },
  ];
}

/**
 * Headline KPI cards. Each card opens the report it was taken from.
 */
export default function KpiGrid({ data, loading }: KpiGridProps) {
  if (loading && !data) {
    return (
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-8" aria-busy="true" aria-label="Loading yarn KPIs">
        {Array.from({ length: 8 }).map((_, index) => (
          <li key={index} className="h-24 animate-pulse rounded-xl border border-gray-200 bg-gray-100" />
        ))}
      </ul>
    );
  }

  if (!data) return null;

  return (
    <ul className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-8" aria-label="Yarn KPIs">
      {kpiItems(data).map((item) => (
        <li key={item.label} className={`relative h-full rounded-xl border border-gray-200 border-l-4 bg-white shadow-sm ${item.accent}`}>
          <div className="absolute right-1.5 top-1.5">
            <SectionInfo id={item.info} />
          </div>
          <Link href={item.href} className="block h-full p-3 pr-8 hover:bg-violet-50/40">
            <p className="text-[11px] font-medium uppercase tracking-wide text-gray-500">{item.label}</p>
            <p className="mt-1 text-lg font-semibold tabular-nums text-gray-900">{item.value}</p>
            <p className="mt-1 text-[11px] text-gray-500">{item.hint}</p>
          </Link>
        </li>
      ))}
    </ul>
  );
}

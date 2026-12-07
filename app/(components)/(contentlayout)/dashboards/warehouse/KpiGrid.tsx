"use client";

import Link from "next/link";
import React from "react";
import type { WarehouseReportsDashboard } from "@/shared/services/warehouseReportsDashboardService";
import { formatQty } from "./format";
import SectionInfo from "./SectionInfo";
import type { SectionInfoId } from "./sectionInfoCopy";

interface KpiGridProps {
  data: WarehouseReportsDashboard | null;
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
 * Builds the eight headline numbers from the four warehouse reports.
 * @param data Dashboard payload
 */
function kpiItems(data: WarehouseReportsDashboard): KpiItem[] {
  const { stock, inward, fulfilment, returns } = data;
  return [
    {
      label: "On hand",
      value: formatQty(stock.total),
      hint: `${formatQty(stock.styles)} styles`,
      href: "/warehouse-management/reports?tab=warehouse-stock",
      accent: "border-l-violet-500",
      info: "onHand",
    },
    {
      label: "Available",
      value: formatQty(stock.available),
      hint: `${formatQty(stock.withAvailable)} styles`,
      href: "/warehouse-management/reports?tab=warehouse-stock",
      accent: "border-l-emerald-500",
      info: "available",
    },
    {
      label: "Blocked",
      value: formatQty(stock.blocked),
      hint: `${formatQty(stock.withBlocked)} styles`,
      href: "/warehouse-management/reports?tab=warehouse-stock",
      accent: "border-l-amber-500",
      info: "blocked",
    },
    {
      label: "Received",
      value: formatQty(inward.receivedQty),
      hint: `${formatQty(inward.lines)} lines`,
      href: "/warehouse-management/reports?tab=inward",
      accent: "border-l-cyan-500",
      info: "inwardReceived",
    },
    {
      label: "Inward gap",
      value: formatQty(inward.gap),
      hint: `${formatQty(inward.factoryQty)} from factory`,
      href: "/warehouse-management/reports?tab=inward",
      accent: "border-l-orange-500",
      info: "gap",
    },
    {
      label: "Orders",
      value: formatQty(fulfilment.orders),
      hint: `${formatQty(fulfilment.qty)} pcs`,
      href: "/warehouse-management/reports?tab=order-fulfilment",
      accent: "border-l-blue-500",
      info: "orders",
    },
    {
      label: "Fulfilled",
      value: formatQty(fulfilment.fulfilled),
      hint: `${formatQty(fulfilment.pending)} pending`,
      href: "/warehouse-management/reports?tab=order-fulfilment",
      accent: "border-l-teal-500",
      info: "fulfilled",
    },
    {
      label: "Returns",
      value: formatQty(returns.count),
      hint: `${formatQty(returns.rto)} RTO`,
      href: "/warehouse-management/reports?tab=returns",
      accent: "border-l-rose-500",
      info: "returns",
    },
  ];
}

/**
 * Headline KPI cards. Each card opens the report it was taken from.
 */
export default function KpiGrid({ data, loading }: KpiGridProps) {
  if (loading && !data) {
    return (
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-8" aria-busy="true" aria-label="Loading warehouse KPIs">
        {Array.from({ length: 8 }).map((_, index) => (
          <li key={index} className="h-24 animate-pulse rounded-xl border border-gray-200 bg-gray-100" />
        ))}
      </ul>
    );
  }

  if (!data) return null;

  return (
    <ul className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-8" aria-label="Warehouse KPIs">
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

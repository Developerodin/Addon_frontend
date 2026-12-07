"use client";

import Link from "next/link";
import React from "react";
import type { VendorReportsDashboard } from "@/shared/services/vendorReportsDashboardService";
import { formatInr, formatQty } from "./format";
import SectionInfo from "./SectionInfo";
import type { SectionInfoId } from "./sectionInfoCopy";

interface KpiGridProps {
  data: VendorReportsDashboard | null;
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
 * Builds the eight headline numbers from the two vendor reports.
 * @param data Dashboard payload
 */
function kpiItems(data: VendorReportsDashboard): KpiItem[] {
  const { daily, invoice } = data;
  return [
    {
      label: "Output in range",
      value: formatQty(daily.grandTotal),
      hint: `${formatQty(daily.todayTotal)} today`,
      href: "/reports/vendor-daily-production-summary",
      accent: "border-l-emerald-500",
      info: "outputInRange",
    },
    {
      label: "M1 booked",
      value: formatQty(daily.byKind.m1),
      hint: "Secondary + final checking",
      href: "/reports/vendor-daily-production-summary",
      accent: "border-l-teal-500",
      info: "m1Booked",
    },
    {
      label: "Defects booked",
      value: formatQty(daily.byKind.defect),
      hint: "M2, M3, M4, VM4",
      href: "/reports/vendor-daily-production-summary",
      accent: "border-l-rose-500",
      info: "defectsBooked",
    },
    {
      label: "Ready for dispatch",
      value: formatQty(daily.dispatchTotal),
      hint: "Left the dispatch floor",
      href: "/reports/vendor-daily-production-summary",
      accent: "border-l-violet-500",
      info: "readyForDispatch",
    },
    {
      label: "Invoice qty",
      value: formatQty(invoice.invoiceQty),
      hint: `Short/excess ${formatQty(invoice.shortExc)}`,
      href: "/reports/invoice-report",
      accent: "border-l-blue-500",
      info: "invoiceQty",
    },
    {
      label: "WH transfer",
      value: formatQty(invoice.stnQty),
      hint: `${formatQty(invoice.boxes)} boxes`,
      href: "/reports/invoice-report",
      accent: "border-l-cyan-500",
      info: "stnQty",
    },
    {
      label: "Pending inward",
      value: formatQty(invoice.pendingInward),
      hint: `${formatQty(invoice.lots)} invoices`,
      href: "/reports/invoice-report",
      accent: "border-l-amber-500",
      info: "pendingInward",
    },
    {
      label: "PO value",
      value: formatInr(invoice.poValue),
      hint: `${formatQty(invoice.purchaseOrders)} POs · ${formatQty(invoice.vendors)} ${invoice.vendors === 1 ? "vendor" : "vendors"}`,
      href: "/reports/invoice-report",
      accent: "border-l-slate-500",
      info: "poValue",
    },
  ];
}

/**
 * Headline KPI cards. Each card opens the report it was taken from.
 */
export default function KpiGrid({ data, loading }: KpiGridProps) {
  if (loading && !data) {
    return (
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-8" aria-busy="true" aria-label="Loading vendor KPIs">
        {Array.from({ length: 8 }).map((_, index) => (
          <li key={index} className="h-24 animate-pulse rounded-xl border border-gray-200 bg-gray-100" />
        ))}
      </ul>
    );
  }

  if (!data) return null;

  return (
    <ul className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-8" aria-label="Vendor KPIs">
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

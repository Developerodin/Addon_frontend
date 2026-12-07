"use client";

import Link from "next/link";
import React from "react";
import type { YarnReportsDashboard } from "@/shared/services/yarnReportsDashboardService";
import { formatKg } from "./format";
import SectionInfo from "./SectionInfo";
import type { SectionInfoId } from "./sectionInfoCopy";

interface ReportCardsProps {
  data: YarnReportsDashboard;
}

interface Metric {
  label: string;
  value: string;
}

interface ReportCard {
  title: string;
  href: string;
  info: SectionInfoId;
  metrics: Metric[];
}

/**
 * One summary card per yarn report.
 * @param data Dashboard payload
 */
function reportCards(data: YarnReportsDashboard): ReportCard[] {
  const stockTo = data.stock.clamped && data.stock.to ? ` to ${data.stock.to}` : "";
  return [
    {
      title: "Yarn Demand",
      href: "/reports/yarn-demand",
      info: "yarnDemand",
      metrics: [
        { label: "Outstanding", value: formatKg(data.demand.outstandingKg) },
        { label: "Required", value: formatKg(data.demand.requiredKg) },
        { label: "Short on ST", value: formatKg(data.demand.shortOnSt) },
      ],
    },
    {
      title: "Live Inventory",
      href: "/yarn-management/dashboard",
      info: "liveInventory",
      metrics: [
        { label: "On hand", value: formatKg(data.inventory.onHandKg) },
        { label: "Unallocated", value: formatKg(data.inventory.unallocatedKg) },
        { label: "Blocked", value: formatKg(data.inventory.blockedKg) },
      ],
    },
    {
      title: "Yarn Stock Report",
      href: "/yarn-management/dashboard/report",
      info: "stockReport",
      metrics: [
        { label: "Opening", value: formatKg(data.stock.openingKg) },
        { label: "Purchase", value: formatKg(data.stock.purKg) },
        { label: `Closing${stockTo}`, value: formatKg(data.stock.closingKg) },
      ],
    },
    {
      title: "PO Analytics",
      href: "/yarn-management/dashboard/analytics?tab=purchase-orders",
      info: "poAnalytics",
      metrics: [
        { label: "Ordered", value: formatKg(data.po.orderedKg) },
        { label: "Received", value: formatKg(data.po.receivedKg) },
        { label: "Outstanding", value: formatKg(data.po.outstandingKg) },
      ],
    },
    {
      title: "Yarn Analytics",
      href: "/yarn-management/dashboard/analytics?tab=yarn",
      info: "yarnAnalytics",
      metrics: [
        { label: "Issued", value: formatKg(data.transactions.issuedKg) },
        { label: "Types", value: formatKg(data.transactions.byType.length) },
        { label: "Returned", value: formatKg(data.stock.returnedKg) },
      ],
    },
  ];
}

/**
 * Report summary cards. Each one links through to the full report.
 */
export default function ReportCards({ data }: ReportCardsProps) {
  return (
    <section aria-labelledby="yarn-report-summaries-heading">
      <h2 id="yarn-report-summaries-heading" className="mb-3 text-sm font-semibold text-gray-900">
        Report summaries
      </h2>
      <ul className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {reportCards(data).map((card) => (
          <li key={card.href}>
            <article className="flex h-full flex-col rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-sm font-semibold text-gray-900">{card.title}</h3>
                <SectionInfo id={card.info} />
              </div>
              <dl className="mt-3 grid grid-cols-3 gap-2">
                {card.metrics.map((metric) => (
                  <div key={metric.label}>
                    <dt className="text-[11px] text-gray-500">{metric.label}</dt>
                    <dd className="text-sm font-semibold tabular-nums text-gray-900">{metric.value}</dd>
                  </div>
                ))}
              </dl>
              <Link href={card.href} className="mt-4 text-xs font-medium text-violet-700 hover:text-violet-900">
                Open report
              </Link>
            </article>
          </li>
        ))}
      </ul>
    </section>
  );
}

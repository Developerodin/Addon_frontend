"use client";

import Link from "next/link";
import React from "react";
import type { ProductionReportsDashboard } from "@/shared/services/productionReportsDashboardService";
import { formatQty } from "./dates";
import SectionInfo from "./SectionInfo";
import type { SectionInfoId } from "./sectionInfoCopy";

interface ReportCardsProps {
  data: ProductionReportsDashboard;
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
 * One summary card per production report, using the same numbers as the source screen.
 * @param data Dashboard payload
 */
function reportCards(data: ProductionReportsDashboard): ReportCard[] {
  const peak = data.backlog.peak;
  return [
    {
      title: "Order Tracker",
      href: "/reports/order-tracker",
      info: "orderTracker",
      metrics: [
        { label: "Orders", value: formatQty(data.orderTracker.total) },
        { label: "Open", value: formatQty(data.orderTracker.open) },
        { label: "Opened in range", value: formatQty(data.orderTracker.openedInRange) },
      ],
    },
    {
      title: "Production order summary",
      href: "/reports/production-order-summary",
      info: "orderSummary",
      metrics: [
        { label: "Knit pending", value: formatQty(data.orderSummary.pendingQty) },
        { label: "On machine", value: formatQty(data.orderSummary.onMachine) },
        { label: "Unplanned", value: formatQty(data.orderSummary.unplanned) },
      ],
    },
    {
      title: "Daily production summary",
      href: "/reports/daily-production-summary",
      info: "dailySummary",
      metrics: [
        { label: "Output", value: formatQty(data.daily.grandTotal) },
        { label: "M1", value: formatQty(data.daily.byKind.m1) },
        { label: "Defects", value: formatQty(data.daily.byKind.defect) },
      ],
    },
    {
      title: "Advanced Planning",
      href: "/reports/advanced-planning",
      info: "advancedPlanning",
      metrics: [
        { label: "Machines queued", value: formatQty(data.planning.withQueue) },
        { label: "Queue lines", value: formatQty(data.planning.queuedLines) },
        { label: "Running", value: formatQty(data.planning.runningLines) },
      ],
    },
    {
      title: "Needle Wise Planning",
      href: "/reports/needle-wise-planning",
      info: "needleWise",
      metrics: [
        { label: "On machine", value: formatQty(data.needle.onMachineQty) },
        { label: "Needles", value: formatQty(data.needle.needleCount) },
        { label: "Unplanned articles", value: formatQty(data.orderSummary.articleCounts.unplanned) },
      ],
    },
    {
      title: "Backlog report",
      href: "/reports/backlog-report",
      info: "backlogReport",
      metrics: [
        { label: "Pending now", value: formatQty(data.backlog.total) },
        { label: "Upcoming", value: formatQty(data.backlog.upcomingTotal) },
        { label: "Peak day", value: peak ? formatQty(peak.total) : "—" },
      ],
    },
    {
      title: "Core Report",
      href: "/reports/core-report",
      info: "coreReport",
      metrics: [
        { label: "Warehouse", value: formatQty(data.core.warehouseOnHand) },
        { label: "Inward pending", value: formatQty(data.core.inwardPending) },
        { label: "Vendor pending", value: formatQty(data.core.vendorPending) },
      ],
    },
  ];
}

/**
 * Report summary cards. Each one links through to the full report.
 */
export default function ReportCards({ data }: ReportCardsProps) {
  return (
    <section aria-labelledby="report-summaries-heading">
      <h2 id="report-summaries-heading" className="mb-3 text-sm font-semibold text-gray-900">
        Report summaries
      </h2>
      <ul className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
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
              <Link
                href={card.href}
                className="mt-4 text-xs font-medium text-violet-700 hover:text-violet-900"
              >
                Open report
              </Link>
            </article>
          </li>
        ))}
      </ul>
    </section>
  );
}

"use client";

import Link from "next/link";
import React from "react";
import type { SalesReportsDashboard } from "@/shared/services/salesReportsDashboardService";
import { formatQty } from "./format";
import SectionInfo from "./SectionInfo";

interface ReportCardsProps {
  data: SalesReportsDashboard;
}

/**
 * The Sales and order report card. This menu has one report.
 */
export default function ReportCards({ data }: ReportCardsProps) {
  const metrics = [
    { label: "Orders", value: formatQty(data.sales.orders) },
    { label: "Quantity", value: formatQty(data.sales.qty) },
    { label: "Dispatch", value: formatQty(data.sales.dispatch) },
  ];

  return (
    <section aria-labelledby="sales-report-summaries-heading">
      <h2 id="sales-report-summaries-heading" className="mb-3 text-sm font-semibold text-gray-900">Report summary</h2>
      <article className="max-w-xl rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-sm font-semibold text-gray-900">Sales and order report</h3>
          <SectionInfo id="report" />
        </div>
        <dl className="mt-3 grid grid-cols-3 gap-2">
          {metrics.map((metric) => (
            <div key={metric.label}>
              <dt className="text-[11px] text-gray-500">{metric.label}</dt>
              <dd className="text-sm font-semibold tabular-nums text-gray-900">{metric.value}</dd>
            </div>
          ))}
        </dl>
        <Link href="/reports/sales-report" className="mt-4 inline-block text-xs font-medium text-violet-700 hover:text-violet-900">
          Open report
        </Link>
      </article>
    </section>
  );
}

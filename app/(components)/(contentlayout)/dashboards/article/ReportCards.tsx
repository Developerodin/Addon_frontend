"use client";

import Link from "next/link";
import React from "react";
import type { ArticleReportsDashboard } from "@/shared/services/articleReportsDashboardService";
import { formatQty } from "./format";
import SectionInfo from "./SectionInfo";

interface ReportCardsProps {
  data: ArticleReportsDashboard;
}

/**
 * The Article reports card. This menu has one report.
 */
export default function ReportCards({ data }: ReportCardsProps) {
  const totals = data.totals;
  const metrics = [
    { label: "Pipeline", value: formatQty(totals.pipeline) },
    { label: "Warehouse", value: formatQty(totals.warehouseStock) },
    { label: "Vendor pending", value: formatQty(totals.vendorPendingTotal) },
  ];

  return (
    <section aria-labelledby="article-report-summaries-heading">
      <h2 id="article-report-summaries-heading" className="mb-3 text-sm font-semibold text-gray-900">Report summary</h2>
      <article className="max-w-xl rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-sm font-semibold text-gray-900">Article reports</h3>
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
        <Link href="/reports/article-reports" className="mt-4 inline-block text-xs font-medium text-violet-700 hover:text-violet-900">
          Open report
        </Link>
      </article>
    </section>
  );
}

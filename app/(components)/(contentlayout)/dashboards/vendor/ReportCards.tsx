"use client";

import Link from "next/link";
import React from "react";
import type { VendorReportsDashboard } from "@/shared/services/vendorReportsDashboardService";
import { formatInr, formatQty } from "./format";
import SectionInfo from "./SectionInfo";
import type { SectionInfoId } from "./sectionInfoCopy";

interface ReportCardsProps {
  data: VendorReportsDashboard;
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
 * One summary card per vendor report.
 * @param data Dashboard payload
 */
function reportCards(data: VendorReportsDashboard): ReportCard[] {
  return [
    {
      title: "Vendor daily production summary",
      href: "/reports/vendor-daily-production-summary",
      info: "dailySummary",
      metrics: [
        { label: "Output", value: formatQty(data.daily.grandTotal) },
        { label: "M1", value: formatQty(data.daily.byKind.m1) },
        { label: "Defects", value: formatQty(data.daily.byKind.defect) },
      ],
    },
    {
      title: "Vendor Report",
      href: "/reports/invoice-report",
      info: "vendorReport",
      metrics: [
        { label: "Invoice qty", value: formatQty(data.invoice.invoiceQty) },
        { label: "Pending inward", value: formatQty(data.invoice.pendingInward) },
        { label: "PO value", value: formatInr(data.invoice.poValue) },
      ],
    },
  ];
}

/**
 * Report summary cards. Each one links through to the full report.
 */
export default function ReportCards({ data }: ReportCardsProps) {
  return (
    <section aria-labelledby="vendor-report-summaries-heading">
      <h2 id="vendor-report-summaries-heading" className="mb-3 text-sm font-semibold text-gray-900">
        Report summaries
      </h2>
      <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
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

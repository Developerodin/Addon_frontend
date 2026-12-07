"use client";

import Link from "next/link";
import React from "react";
import type { WarehouseReportsDashboard } from "@/shared/services/warehouseReportsDashboardService";
import { formatQty } from "./format";
import SectionInfo from "./SectionInfo";
import type { SectionInfoId } from "./sectionInfoCopy";

interface ReportCardsProps {
  data: WarehouseReportsDashboard;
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
 * One summary card per warehouse report.
 * @param data Dashboard payload
 */
function reportCards(data: WarehouseReportsDashboard): ReportCard[] {
  return [
    {
      title: "Warehouse stock",
      href: "/warehouse-management/reports?tab=warehouse-stock",
      info: "stockReport",
      metrics: [
        { label: "Styles", value: formatQty(data.stock.styles) },
        { label: "Total", value: formatQty(data.stock.total) },
        { label: "Available", value: formatQty(data.stock.available) },
      ],
    },
    {
      title: "Inward report",
      href: "/warehouse-management/reports?tab=inward",
      info: "inwardReport",
      metrics: [
        { label: "Lines", value: formatQty(data.inward.lines) },
        { label: "Received", value: formatQty(data.inward.receivedQty) },
        { label: "Gap", value: formatQty(data.inward.gap) },
      ],
    },
    {
      title: "Order fulfilment",
      href: "/warehouse-management/reports?tab=order-fulfilment",
      info: "fulfilmentReport",
      metrics: [
        { label: "Orders", value: formatQty(data.fulfilment.orders) },
        { label: "Qty", value: formatQty(data.fulfilment.qty) },
        { label: "Pending", value: formatQty(data.fulfilment.pending) },
      ],
    },
    {
      title: "Return report",
      href: "/warehouse-management/reports?tab=returns",
      info: "returnReport",
      metrics: [
        { label: "Returns", value: formatQty(data.returns.count) },
        { label: "Invoice qty", value: formatQty(data.returns.invoiceQty) },
        { label: "Scanned", value: formatQty(data.returns.scannedQty) },
      ],
    },
  ];
}

/**
 * Report summary cards. Each one links through to the full report.
 */
export default function ReportCards({ data }: ReportCardsProps) {
  return (
    <section aria-labelledby="warehouse-report-summaries-heading">
      <h2 id="warehouse-report-summaries-heading" className="mb-3 text-sm font-semibold text-gray-900">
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

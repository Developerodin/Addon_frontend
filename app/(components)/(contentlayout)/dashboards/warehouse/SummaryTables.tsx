"use client";

import React from "react";
import type { WarehouseReportsDashboard } from "@/shared/services/warehouseReportsDashboardService";
import { formatQty, labelize } from "./format";
import SectionInfo from "./SectionInfo";
import type { SectionInfoId } from "./sectionInfoCopy";

interface SummaryTablesProps {
  data: WarehouseReportsDashboard;
}

interface TableCardProps {
  title: string;
  hint: string;
  info: SectionInfoId;
  caption: string;
  children: React.ReactNode;
}

const NUM = "px-3 py-2 text-right font-medium whitespace-nowrap";
const NUM_CELL = "px-3 py-2 text-right tabular-nums whitespace-nowrap text-gray-900";

/**
 * One bottom card. The heading stays outside the grid so it does not occupy a column.
 */
function TableCard({ title, hint, info, caption, children }: TableCardProps) {
  return (
    <article className="flex h-full min-w-0 flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
      <header className="flex items-start justify-between gap-2 border-b border-gray-100 px-4 py-3">
        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-gray-900">{title}</h3>
          <p className="text-xs text-gray-500">{hint}</p>
        </div>
        <SectionInfo id={info} />
      </header>
      <div className="min-h-[220px] flex-1 overflow-auto">
        <table className="w-full table-fixed text-sm">
          <caption className="sr-only">{caption}</caption>
          {children}
        </table>
      </div>
    </article>
  );
}

/**
 * Bottom tables. Largest styles is its own full-width row so the style code has a column.
 * The other three share one row and use the same number-column width.
 */
export default function SummaryTables({ data }: SummaryTablesProps) {
  return (
    <section aria-labelledby="warehouse-summary-tables-heading" className="space-y-4">
      <h2 id="warehouse-summary-tables-heading" className="text-sm font-semibold text-gray-900">Tables</h2>

      <TableCard
        title="Largest styles"
        hint="Top 8 by total quantity"
        info="stylesTable"
        caption="Styles with the highest warehouse quantity"
      >
        <colgroup>
          <col className="w-[18%]" />
          <col className="w-[28%]" />
          <col className="w-[12%]" />
          <col className="w-[16%]" />
          <col className="w-[9%]" />
          <col className="w-[8%]" />
          <col className="w-[9%]" />
        </colgroup>
        <thead className="sticky top-0 bg-gray-50 text-left text-xs text-gray-500">
          <tr>
            <th scope="col" className="px-3 py-2 font-medium">Style</th>
            <th scope="col" className="px-3 py-2 font-medium">Product</th>
            <th scope="col" className="px-3 py-2 font-medium">Factory</th>
            <th scope="col" className="px-3 py-2 font-medium">Brand</th>
            <th scope="col" className={NUM}>Total</th>
            <th scope="col" className={NUM}>Blocked</th>
            <th scope="col" className={NUM}>Available</th>
          </tr>
        </thead>
        <tbody>
          {data.stock.top.length === 0 ? (
            <tr><td colSpan={7} className="px-3 py-6 text-center text-gray-400">No stock</td></tr>
          ) : data.stock.top.map((row) => (
            <tr key={row.style} className="border-t border-gray-100">
              <th scope="row" className="truncate px-3 py-2 text-left font-medium text-gray-900" title={row.style}>{row.style}</th>
              <td className="truncate px-3 py-2 text-gray-700" title={row.product}>{row.product}</td>
              <td className="truncate px-3 py-2 text-gray-700" title={row.factory}>{row.factory}</td>
              <td className="truncate px-3 py-2 text-gray-700" title={row.brand}>{row.brand}</td>
              <td className={NUM_CELL}>{formatQty(row.total)}</td>
              <td className={NUM_CELL}>{formatQty(row.blocked)}</td>
              <td className={NUM_CELL}>{formatQty(row.available)}</td>
            </tr>
          ))}
        </tbody>
      </TableCard>

      <div className="grid grid-cols-1 items-stretch gap-4 xl:grid-cols-3">
        <TableCard title="Inward by status" hint="Factory, received, and the gap" info="statusTable" caption="Inward lines grouped by status">
          <colgroup>
            <col className="w-[34%]" />
            <col className="w-[22%]" />
            <col className="w-[22%]" />
            <col className="w-[22%]" />
          </colgroup>
          <thead className="sticky top-0 bg-gray-50 text-left text-xs text-gray-500">
            <tr>
              <th scope="col" className="px-3 py-2 font-medium">Status</th>
              <th scope="col" className={NUM}>Lines</th>
              <th scope="col" className={NUM}>Received</th>
              <th scope="col" className={NUM}>Gap</th>
            </tr>
          </thead>
          <tbody>
            {data.inward.byStatus.length === 0 ? (
              <tr><td colSpan={4} className="px-3 py-6 text-center text-gray-400">No inward lines</td></tr>
            ) : data.inward.byStatus.map((row) => (
              <tr key={row.name} className="border-t border-gray-100">
                <th scope="row" className="truncate px-3 py-2 text-left font-medium capitalize text-gray-900">{labelize(row.name)}</th>
                <td className={NUM_CELL}>{formatQty(row.lines)}</td>
                <td className={NUM_CELL}>{formatQty(row.receivedQty)}</td>
                <td className={NUM_CELL}>{formatQty(row.gap || 0)}</td>
              </tr>
            ))}
          </tbody>
        </TableCard>

        <TableCard title="Largest clients" hint="Top 8 by ordered quantity" info="clientsTable" caption="Clients with the highest ordered quantity">
          <colgroup>
            <col className="w-[46%]" />
            <col className="w-[18%]" />
            <col className="w-[16%]" />
            <col className="w-[20%]" />
          </colgroup>
          <thead className="sticky top-0 bg-gray-50 text-left text-xs text-gray-500">
            <tr>
              <th scope="col" className="px-3 py-2 font-medium">Client</th>
              <th scope="col" className="px-3 py-2 font-medium">Type</th>
              <th scope="col" className={NUM}>Orders</th>
              <th scope="col" className={NUM}>Qty</th>
            </tr>
          </thead>
          <tbody>
            {data.fulfilment.clients.length === 0 ? (
              <tr><td colSpan={4} className="px-3 py-6 text-center text-gray-400">No orders</td></tr>
            ) : data.fulfilment.clients.map((row) => (
              <tr key={`${row.client}-${row.type}`} className="border-t border-gray-100">
                <th scope="row" className="truncate px-3 py-2 text-left font-medium text-gray-900" title={row.client}>{row.client}</th>
                <td className="truncate px-3 py-2 text-gray-600">{row.type || "—"}</td>
                <td className={NUM_CELL}>{formatQty(row.orders)}</td>
                <td className={NUM_CELL}>{formatQty(row.qty)}</td>
              </tr>
            ))}
          </tbody>
        </TableCard>

        <TableCard title="Recent returns" hint="Latest in the returns window" info="returnsTable" caption="Latest warehouse returns">
          <colgroup>
            <col className="w-[40%]" />
            <col className="w-[16%]" />
            <col className="w-[22%]" />
            <col className="w-[22%]" />
          </colgroup>
          <thead className="sticky top-0 bg-gray-50 text-left text-xs text-gray-500">
            <tr>
              <th scope="col" className="px-3 py-2 font-medium">Return</th>
              <th scope="col" className="px-3 py-2 font-medium">Type</th>
              <th scope="col" className={NUM}>Invoice</th>
              <th scope="col" className={NUM}>Scanned</th>
            </tr>
          </thead>
          <tbody>
            {data.returns.recent.length === 0 ? (
              <tr><td colSpan={4} className="px-3 py-6 text-center text-gray-400">No returns</td></tr>
            ) : data.returns.recent.map((row) => (
              <tr key={row.returnNumber} className="border-t border-gray-100">
                <th scope="row" className="truncate px-3 py-2 text-left font-medium text-gray-900" title={row.returnNumber}>{row.returnNumber}</th>
                <td className="truncate px-3 py-2 uppercase text-gray-600">{row.type || "—"}</td>
                <td className={NUM_CELL}>{formatQty(row.invoiceQty)}</td>
                <td className={NUM_CELL}>{formatQty(row.scannedQty)}</td>
              </tr>
            ))}
          </tbody>
        </TableCard>
      </div>
    </section>
  );
}

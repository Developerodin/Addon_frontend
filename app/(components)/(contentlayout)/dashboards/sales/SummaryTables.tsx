"use client";

import React from "react";
import type { SalesReportsDashboard } from "@/shared/services/salesReportsDashboardService";
import { formatQty, labelize } from "./format";
import SectionInfo from "./SectionInfo";
import type { SectionInfoId } from "./sectionInfoCopy";

interface SummaryTablesProps {
  data: SalesReportsDashboard;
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
 * One table card. Headings stay outside the grid.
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
 * Category, client, and recent-order tables. One row of three so no column is left blank.
 */
export default function SummaryTables({ data }: SummaryTablesProps) {
  const sales = data.sales;
  return (
    <section aria-labelledby="sales-summary-tables-heading" className="space-y-4">
      <h2 id="sales-summary-tables-heading" className="text-sm font-semibold text-gray-900">Tables</h2>
      <div className="grid grid-cols-1 items-stretch gap-4 xl:grid-cols-3">
        <TableCard title="Categories" hint="Quantity by line category" info="categoryTable" caption="Order categories">
          <colgroup>
            <col className="w-[46%]" />
            <col className="w-[24%]" />
            <col className="w-[30%]" />
          </colgroup>
          <thead className="sticky top-0 bg-gray-50 text-left text-xs text-gray-500">
            <tr>
              <th scope="col" className="px-3 py-2 font-medium">Category</th>
              <th scope="col" className={NUM}>Orders</th>
              <th scope="col" className={NUM}>Qty</th>
            </tr>
          </thead>
          <tbody>
            {sales.byCategory.length === 0 ? (
              <tr><td colSpan={3} className="px-3 py-6 text-center text-gray-400">No orders</td></tr>
            ) : sales.byCategory.map((row) => (
              <tr key={row.name} className="border-t border-gray-100">
                <th scope="row" className="truncate px-3 py-2 text-left font-medium text-gray-900" title={row.name}>{row.name}</th>
                <td className={NUM_CELL}>{formatQty(row.orders)}</td>
                <td className={NUM_CELL}>{formatQty(row.qty)}</td>
              </tr>
            ))}
          </tbody>
        </TableCard>

        <TableCard title="Largest clients" hint="Top 8 by quantity" info="clientsTable" caption="Clients with the highest ordered quantity">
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
            {sales.clients.length === 0 ? (
              <tr><td colSpan={4} className="px-3 py-6 text-center text-gray-400">No orders</td></tr>
            ) : sales.clients.map((row) => (
              <tr key={`${row.client}-${row.type}`} className="border-t border-gray-100">
                <th scope="row" className="truncate px-3 py-2 text-left font-medium text-gray-900" title={row.client}>{row.client}</th>
                <td className="truncate px-3 py-2 text-gray-600">{row.type || "—"}</td>
                <td className={NUM_CELL}>{formatQty(row.orders)}</td>
                <td className={NUM_CELL}>{formatQty(row.qty)}</td>
              </tr>
            ))}
          </tbody>
        </TableCard>

        <TableCard title="Recent orders" hint="Latest in the window" info="ordersTable" caption="Latest warehouse orders">
          <colgroup>
            <col className="w-[28%]" />
            <col className="w-[34%]" />
            <col className="w-[18%]" />
            <col className="w-[20%]" />
          </colgroup>
          <thead className="sticky top-0 bg-gray-50 text-left text-xs text-gray-500">
            <tr>
              <th scope="col" className="px-3 py-2 font-medium">Order</th>
              <th scope="col" className="px-3 py-2 font-medium">Client</th>
              <th scope="col" className="px-3 py-2 font-medium">Stage</th>
              <th scope="col" className={NUM}>Qty</th>
            </tr>
          </thead>
          <tbody>
            {sales.recent.length === 0 ? (
              <tr><td colSpan={4} className="px-3 py-6 text-center text-gray-400">No orders</td></tr>
            ) : sales.recent.map((row) => (
              <tr key={`${row.orderNumber}-${row.date}`} className="border-t border-gray-100">
                <th scope="row" className="truncate px-3 py-2 text-left font-medium text-gray-900" title={row.orderNumber}>{row.orderNumber}</th>
                <td className="truncate px-3 py-2 text-gray-700" title={row.client}>{row.client}</td>
                <td className="truncate px-3 py-2 capitalize text-gray-600">{labelize(row.stage)}</td>
                <td className={NUM_CELL}>{formatQty(row.qty)}</td>
              </tr>
            ))}
          </tbody>
        </TableCard>
      </div>
    </section>
  );
}

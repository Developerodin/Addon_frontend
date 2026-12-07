"use client";

import React from "react";
import type { OrderReportRow } from "./salesOrderReportModel";

const TH = "px-2 py-2 text-left text-[11px] font-bold text-[#495057] uppercase border border-gray-200 whitespace-nowrap";
const TD = "px-2 py-1.5 text-[12px] border border-gray-200 align-top";

const COLUMNS = [
  "Date",
  "Order",
  "Client",
  "Category",
  "Qty",
  "Current status",
  "Pick & pack",
  "Scanning",
  "Billing",
  "Dispatch",
  "Dispatch details",
  "Returns",
] as const;

/**
 * Colour for a pipeline mark.
 */
function markClass(value: string): string {
  if (value === "Done" || value === "Delivered") return "bg-emerald-100 text-emerald-800";
  if (value === "In progress" || value === "Ready" || value === "Partial" || value === "Pickup") {
    return "bg-amber-100 text-amber-800";
  }
  if (value === "Pending") return "bg-gray-100 text-gray-600";
  return "bg-transparent text-gray-400";
}

/**
 * End-to-end order grid: current stage, pick/pack, scanning, billing, dispatch, returns.
 */
export default function SalesOrderTable({
  rows,
  page,
  pageSize,
  onPageChange,
  onPageSizeChange,
  loading,
}: {
  rows: OrderReportRow[];
  page: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  loading: boolean;
}) {
  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageRows = rows.slice((safePage - 1) * pageSize, safePage * pageSize);

  return (
    <section aria-label="Orders">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
        <h2 className="text-[12px] font-bold text-gray-800">Orders</h2>
        <label className="text-[11px] text-gray-600">
          Rows
          <select
            className="ml-1 bg-white border border-gray-200 text-[11px] rounded px-2 py-1"
            value={pageSize}
            onChange={(event) => onPageSizeChange(Number(event.target.value))}
            aria-label="Sales and order report page size"
          >
            {[25, 50, 100, 250].map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse border border-gray-200">
          <thead>
            <tr className="bg-gray-50">
              {COLUMNS.map((heading) => (
                <th key={heading} className={TH}>
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {pageRows.length === 0 ? (
              <tr>
                <td colSpan={COLUMNS.length} className={`${TD} text-center text-gray-500 py-8`}>
                  {loading ? "Loading orders…" : "No matching orders"}
                </td>
              </tr>
            ) : (
              pageRows.map((row) => (
                <tr key={row.id} className="hover:bg-gray-50/50">
                  <td className={`${TD} whitespace-nowrap`}>{row.dateLabel}</td>
                  <td className={TD}>
                    <div className="font-semibold text-gray-900">{row.orderNumber}</div>
                    <div className="text-[10px] text-gray-500">{row.addonOrderId}</div>
                  </td>
                  <td className={TD}>
                    <div>{row.clientName}</div>
                    <div className="text-[10px] text-gray-500">{row.clientType}</div>
                  </td>
                  <td className={TD}>{row.categories}</td>
                  <td className={`${TD} text-right`}>{row.qty.toLocaleString("en-IN")}</td>
                  <td className={TD}>
                    <span className="inline-flex px-1.5 py-0.5 text-[10px] font-bold rounded bg-sky-100 text-sky-800">
                      {row.flowLabel}
                    </span>
                  </td>
                  <td className={TD}><Mark value={row.pickPack} /></td>
                  <td className={TD}><Mark value={row.scanning} /></td>
                  <td className={TD}>
                    <Mark value={row.billing} />
                    {row.invoice !== "—" ? <div className="text-[10px] text-gray-500 mt-0.5">{row.invoice}</div> : null}
                  </td>
                  <td className={TD}><Mark value={row.dispatch} /></td>
                  <td className={`${TD} max-w-[220px]`}>{row.dispatchDetails}</td>
                  <td className={`${TD} max-w-[220px]`}>{row.returns}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <nav className="pt-2 flex items-center justify-between text-[11px] text-gray-600" aria-label="Sales and order report pagination">
        <span>
          {rows.length === 0
            ? "No orders"
            : `Showing ${(safePage - 1) * pageSize + 1}–${Math.min(safePage * pageSize, rows.length)} of ${rows.length}`}
        </span>
        <div className="flex gap-1">
          <button
            type="button"
            className="px-2 py-1 font-bold disabled:opacity-30"
            onClick={() => onPageChange(Math.max(1, safePage - 1))}
            disabled={safePage <= 1}
          >
            Previous
          </button>
          <button
            type="button"
            className="px-2 py-1 font-bold disabled:opacity-30"
            onClick={() => onPageChange(Math.min(totalPages, safePage + 1))}
            disabled={safePage >= totalPages}
          >
            Next
          </button>
        </div>
      </nav>
    </section>
  );
}

/**
 * Small status chip. A dash stays plain text.
 */
function Mark({ value }: { value: string }) {
  if (value === "—") return <span className="text-gray-400">—</span>;
  return <span className={`inline-flex px-1.5 py-0.5 text-[10px] font-bold rounded ${markClass(value)}`}>{value}</span>;
}

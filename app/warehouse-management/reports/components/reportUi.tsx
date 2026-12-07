"use client";

import React from "react";

export const REPORT_LABEL = "!flex !flex-col items-stretch gap-1 text-[11px] font-semibold text-[#495057]";
export const REPORT_FIELD =
  "block h-8 w-full !bg-white !border !border-[#adb5bd] text-[12px] !text-[#323251] rounded px-2 focus:outline-none focus:!border-purple-600 focus:!ring-1 focus:!ring-purple-200";

/**
 * Select that fits inside the 32px field. The forms plugin adds 8px vertical padding, which clips the option text.
 */
export const REPORT_SELECT = `${REPORT_FIELD} !appearance-none !bg-none !py-0 !pl-2 !pr-7 !leading-8`;

/**
 * Labelled select with a chevron that does not cover the option text.
 */
export function ReportSelect({
  label,
  widthClass,
  children,
  ...selectProps
}: {
  label: string;
  widthClass: string;
  children: React.ReactNode;
} & React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <label className={`${REPORT_LABEL} ${widthClass}`}>
      <span>{label}</span>
      <span className="relative block">
        <select {...selectProps} className={REPORT_SELECT}>
          {children}
        </select>
        <i
          className="ri-arrow-down-s-line pointer-events-none absolute right-1.5 top-1/2 -translate-y-1/2 text-[16px] leading-none text-[#495057]"
          aria-hidden="true"
        />
      </span>
    </label>
  );
}

const TH = "px-2 py-2 text-left text-[11px] font-bold text-[#495057] uppercase border border-gray-200 whitespace-nowrap";
const TD = "px-2 py-1.5 text-[12px] border border-gray-200 align-top";

/**
 * Compact metric tiles for a warehouse report.
 */
export function ReportStats({ items }: { items: Array<{ label: string; value: string }> }) {
  return (
    <dl className="grid grid-cols-2 sm:grid-cols-4 gap-2">
      {items.map((item) => (
        <div key={item.label} className="border border-gray-200 rounded px-3 py-2 bg-gray-50">
          <dt className="text-[10px] font-bold uppercase text-gray-500">{item.label}</dt>
          <dd className="text-[16px] font-bold text-gray-900 tabular-nums">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/**
 * Indian-grouped integer, or an em dash for empty values.
 * @param value - Quantity
 */
export function formatQty(value: number | undefined | null): string {
  return (value ?? 0).toLocaleString("en-IN");
}

/**
 * Short local date-time for report cells.
 * @param value - ISO timestamp
 */
export function formatStamp(value?: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/**
 * Case-insensitive substring match across joined fields.
 * @param query - User search
 * @param parts - Cell values
 */
export function matchesQuery(query: string, parts: Array<string | number | undefined | null>): boolean {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  return parts.join(" ").toLowerCase().includes(needle);
}

/**
 * Slice already-filtered rows for the visible page.
 */
export function pageSlice<T>(rows: T[], page: number, pageSize: number): T[] {
  const start = (Math.max(1, page) - 1) * pageSize;
  return rows.slice(start, start + pageSize);
}

interface ReportTableProps {
  columns: string[];
  loading: boolean;
  empty: string;
  rows: React.ReactNode;
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
  label: string;
}

/**
 * Dense report table with previous/next paging.
 */
export function ReportTable({
  columns,
  loading,
  empty,
  rows,
  page,
  pageSize,
  total,
  onPageChange,
  label,
}: ReportTableProps) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(page, totalPages);
  const from = total === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const to = Math.min(safePage * pageSize, total);

  return (
    <section aria-label={label}>
      <div className="overflow-x-auto border border-gray-200 rounded">
        <table className="min-w-full border-collapse">
          <thead className="bg-gray-50">
            <tr>
              {columns.map((column) => (
                <th key={column} scope="col" className={TH}>
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td className={`${TD} text-gray-500`} colSpan={columns.length}>
                  Loading…
                </td>
              </tr>
            ) : total === 0 ? (
              <tr>
                <td className={`${TD} text-gray-500`} colSpan={columns.length}>
                  {empty}
                </td>
              </tr>
            ) : (
              rows
            )}
          </tbody>
        </table>
      </div>
      <nav className="pt-2 flex items-center justify-between text-[11px] text-gray-600" aria-label={`${label} pagination`}>
        <span>{total === 0 ? empty : `Showing ${from}–${to} of ${total}`}</span>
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

/** Shared body cell class for warehouse report tables. */
export const REPORT_TD = TD;

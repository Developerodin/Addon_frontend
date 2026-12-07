"use client";

import React from "react";
import type { ArticlePositionMetrics, ArticlePositionRow } from "@/shared/services/productionService";
import type { ArticlePositionColumnKey } from "./articlePositionFormulas";

export interface ArticlePositionTableProps {
  rows: ArticlePositionRow[];
  pageTotals: ArticlePositionMetrics;
  totals: ArticlePositionMetrics;
  total: number;
  vendorColumns: string[];
  onOpenFormula: (key: ArticlePositionColumnKey) => void;
  onOpenOrders: (row: ArticlePositionRow) => void;
}

const NUM = "px-1.5 py-2 text-right text-[12px] border border-gray-300 tabular-nums whitespace-nowrap";
const TH =
  "px-1.5 py-2 text-[10px] font-bold text-[#495057] uppercase tracking-wider border border-gray-300 align-bottom whitespace-nowrap";
const GROUP =
  "px-1.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-center border border-gray-300";
const TEXT = "px-1.5 py-2 text-left text-[12px] border border-gray-300 whitespace-nowrap";

/**
 * Formats a quantity. Blank cover stays blank.
 * @param value Number or null
 * @param digits Fraction digits
 */
function fmt(value: number | null | undefined, digits = 0): string {
  if (value === null || value === undefined || Number.isNaN(value)) return "";
  return value.toLocaleString(undefined, { maximumFractionDigits: digits, minimumFractionDigits: 0 });
}

/**
 * Header cell with a formula info button.
 */
function FormulaHeader({
  label,
  columnKey,
  onOpen,
  hint,
}: {
  label: string;
  columnKey: ArticlePositionColumnKey;
  onOpen: (key: ArticlePositionColumnKey) => void;
  /** Spoken name when the visible label is only the vendor company. */
  hint?: string;
}) {
  return (
    <th scope="col" className={`${TH} text-right`}>
      <span className="inline-flex w-full items-center justify-end gap-0.5">
        {label}
        <button
          type="button"
          className="rounded p-0.5 text-gray-400 hover:bg-purple-50 hover:text-purple-600 focus:outline-none focus:ring-2 focus:ring-purple-500"
          aria-label={`How ${hint ?? label} is calculated`}
          onClick={() => onOpen(columnKey)}
        >
          <i className="ri-information-line text-[11px]" aria-hidden="true" />
        </button>
      </span>
    </th>
  );
}

/**
 * Right-aligned number. Negatives are the shortfall color.
 */
function Num({ value, digits = 0 }: { value: number | null | undefined; digits?: number }) {
  const negative = typeof value === "number" && value < 0;
  return <td className={`${NUM} ${negative ? "text-red-600 font-semibold" : ""}`}>{fmt(value, digits)}</td>;
}

/**
 * One factory-code row plus page and grand totals.
 */
export default function ArticlePositionTable({
  rows,
  pageTotals,
  totals,
  total,
  vendorColumns,
  onOpenFormula,
  onOpenOrders,
}: ArticlePositionTableProps) {
  /**
   * Shared numeric cells for a data row or a totals row.
   */
  const metricCells = (metrics: ArticlePositionMetrics, ordersButton?: ArticlePositionRow) => (
    <>
      <Num value={metrics.warehouseStock} />
      <Num value={metrics.qcPending} />
      <Num value={metrics.productionStock} />
      <Num value={metrics.inTransit} />
      {vendorColumns.map((vendor) => (
        <Num key={vendor} value={metrics.vendorPending?.[vendor] ?? 0} />
      ))}
      <td className={NUM}>
        {ordersButton && metrics.orderCount > 0 ? (
          <button
            type="button"
            className="font-semibold text-purple-700 underline-offset-2 hover:underline"
            onClick={() => onOpenOrders(ordersButton)}
            aria-label={`Open production orders for ${ordersButton.factoryCode}`}
          >
            {fmt(metrics.orderCount)}
          </button>
        ) : (
          fmt(metrics.orderCount)
        )}
      </td>
      <Num value={metrics.orderPlannedQty} />
      <Num value={metrics.pipeline} />
    </>
  );

  return (
    <div className="overflow-x-auto px-[10px] pb-2">
      <table className="min-w-full border-collapse bg-white">
        <caption className="sr-only">
          Article position for {total.toLocaleString()} factory codes. Warehouse stock, QC pending, production stock,
          vendor purchase-order pending, and open production orders.
        </caption>
        <thead>
          <tr>
            <th scope="col" rowSpan={2} className={`${TH} text-left bg-gray-50`}>Brand</th>
            <th scope="col" rowSpan={2} className={`${TH} text-left bg-gray-50`}>Vendor code</th>
            <th scope="col" rowSpan={2} className={`${TH} text-left bg-gray-50`}>Factory code</th>
            <th scope="col" rowSpan={2} className={`${TH} text-left bg-gray-50`}>Color</th>
            <th scope="col" rowSpan={2} className={`${TH} text-left bg-gray-50`}>Type</th>
            <th scope="col" rowSpan={2} className={`${TH} text-left bg-gray-50`}>Name</th>
            <th scope="colgroup" colSpan={4} className={`${GROUP} bg-sky-50 text-sky-900`}>Stock</th>
            {vendorColumns.length > 0 ? (
              <th scope="colgroup" colSpan={vendorColumns.length} className={`${GROUP} bg-amber-50 text-amber-950`}>
                Vendor PO pending
              </th>
            ) : null}
            <th scope="colgroup" colSpan={2} className={`${GROUP} bg-purple-50 text-purple-950`}>
              Production orders
            </th>
            <th scope="col" rowSpan={2} className={`${TH} text-right bg-emerald-50`}>
              <span className="inline-flex w-full items-center justify-end gap-0.5">
                Total pipeline
                <button
                  type="button"
                  className="rounded p-0.5 text-gray-400 hover:bg-purple-50 hover:text-purple-600 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  aria-label="How Total pipeline is calculated"
                  onClick={() => onOpenFormula("pipeline")}
                >
                  <i className="ri-information-line text-[11px]" aria-hidden="true" />
                </button>
              </span>
            </th>
          </tr>
          <tr className="bg-gray-50">
            <FormulaHeader label="Warehouse stock" columnKey="warehouse" onOpen={onOpenFormula} />
            <FormulaHeader label="QC pending" columnKey="qcPending" onOpen={onOpenFormula} />
            <FormulaHeader label="Production stock" columnKey="productionStock" onOpen={onOpenFormula} />
            <FormulaHeader label="In transit" columnKey="inTransit" onOpen={onOpenFormula} />
            {vendorColumns.map((vendor) => (
              <FormulaHeader
                key={vendor}
                label={vendor}
                hint={`vendor PO pending for ${vendor}`}
                columnKey="vendorPending"
                onOpen={onOpenFormula}
              />
            ))}
            <FormulaHeader label="Orders" columnKey="orders" onOpen={onOpenFormula} />
            <FormulaHeader label="Order qty" columnKey="orderQty" onOpen={onOpenFormula} />
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.productId} className="hover:bg-purple-50/40">
              <td className={TEXT}>{row.brand || "—"}</td>
              <td className={TEXT}>{row.vendorCode || "—"}</td>
              <td className={`${TEXT} font-semibold`}>{row.factoryCode || "—"}</td>
              <td className={TEXT}>{row.color || "—"}</td>
              <td className={TEXT}>{row.type || "—"}</td>
              <td className={TEXT}>{row.design || "—"}</td>
              {metricCells(row, row)}
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="bg-gray-50 font-semibold">
            <td className={TEXT} colSpan={6}>Page total</td>
            {metricCells(pageTotals)}
          </tr>
          <tr className="bg-yellow-50 font-semibold">
            <td className={TEXT} colSpan={6}>Grand total ({total.toLocaleString()})</td>
            {metricCells(totals)}
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

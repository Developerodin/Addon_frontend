"use client";

import React, { useEffect } from "react";
import type { ArticlePositionRow } from "@/shared/services/productionService";

export interface ArticlePositionOrdersDrawerProps {
  row: ArticlePositionRow | null;
  onClose: () => void;
}

/**
 * Lists the open production orders behind one Article reports row.
 */
export default function ArticlePositionOrdersDrawer({ row, onClose }: ArticlePositionOrdersDrawerProps) {
  useEffect(() => {
    if (!row) return undefined;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [row, onClose]);

  if (!row) return null;

  return (
    <div className="fixed inset-0 z-[80] flex justify-end">
      <button
        type="button"
        className="absolute inset-0 bg-black/30"
        aria-label="Close open orders"
        onClick={onClose}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="article-position-orders-title"
        className="relative flex h-full w-full max-w-md flex-col bg-white shadow-xl"
      >
        <header className="flex items-start justify-between gap-3 border-b border-gray-100 px-4 py-3">
          <div>
            <h2 id="article-position-orders-title" className="text-sm font-bold text-gray-900">
              Open orders
            </h2>
            <p className="mt-0.5 text-[12px] text-gray-500">
              {row.factoryCode || "—"}
              {row.design ? ` · ${row.design}` : ""}
            </p>
          </div>
          <button
            type="button"
            className="rounded p-1 text-gray-400 hover:bg-gray-50 hover:text-gray-700"
            onClick={onClose}
            aria-label="Close open orders"
          >
            <i className="ri-close-line text-lg" aria-hidden="true" />
          </button>
        </header>
        <div className="flex-1 overflow-auto px-4 py-3">
          {row.orders.length === 0 ? (
            <p className="text-[12px] text-gray-500">No open orders for this factory code.</p>
          ) : (
            <table className="w-full border-collapse text-[12px]">
              <caption className="sr-only">Open production orders for {row.factoryCode}</caption>
              <thead>
                <tr className="text-left text-[10px] font-bold uppercase tracking-wider text-gray-500">
                  <th scope="col" className="border-b border-gray-200 py-2 pr-2">Order</th>
                  <th scope="col" className="border-b border-gray-200 py-2 pr-2">Status</th>
                  <th scope="col" className="border-b border-gray-200 py-2 text-right">Planned qty</th>
                </tr>
              </thead>
              <tbody>
                {row.orders.map((order) => (
                  <tr key={order.orderId} className="border-b border-gray-100">
                    <td className="py-2 pr-2 font-medium text-gray-900">{order.orderNumber || "—"}</td>
                    <td className="py-2 pr-2 text-gray-600">{order.status || "—"}</td>
                    <td className="py-2 text-right tabular-nums">{order.plannedQty.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        <footer className="border-t border-gray-100 px-4 py-3 text-[12px] text-gray-600">
          {row.orderCount.toLocaleString()} orders · {row.orderPlannedQty.toLocaleString()} planned
        </footer>
      </aside>
    </div>
  );
}

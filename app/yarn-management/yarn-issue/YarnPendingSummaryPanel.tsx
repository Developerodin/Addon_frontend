"use client";

import React, { useCallback, useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import {
  getYarnIssuePendingSummary,
  type YarnIssuePendingSummary,
} from "@/shared/services/machineOrderAssignmentService";
import { downloadYarnDemandExcel } from "./yarnDemandExport";

/**
 * Format a mass stored in grams as kg for display (matches yarn-issue page).
 * @param valueInGrams — value in grams
 */
function formatKgDisplay(valueInGrams: number): string {
  const valueInKg = valueInGrams / 1000;
  const formatted = valueInKg.toFixed(2);
  const trimmed = formatted.replace(/\.?0+$/, "");
  const parts = trimmed.split(".");
  if (parts.length === 1) {
    return `${trimmed}.00 kg`;
  }
  if (parts[1].length === 1) {
    return `${trimmed}0 kg`;
  }
  return `${trimmed} kg`;
}

type TabId = "yarn" | "order";

export type YarnSummaryDrawerVariant = "default" | "shortTerm";

export interface YarnPendingSummaryPanelProps {
  /**
   * `shortTerm` flags rows where ST stock is below outstanding demand.
   */
  variant?: YarnSummaryDrawerVariant;
  /** When false, skip the fetch. The drawer passes its open flag. */
  active?: boolean;
  /** Close control. Omitted on the full Yarn Demand report page. */
  onClose?: () => void;
  /** `page` scrolls with the report. `drawer` fills the side panel. */
  layout?: "drawer" | "page";
}

/**
 * True when floor still needs more net yarn than what is available on ST racks (same yarn, warehouse-wide).
 * @param row — aggregated by-yarn summary line
 */
function isShortOnStVersusOutstanding(row: {
  totalOutstandingGrams: number;
  shortTermNetGrams?: number;
}): boolean {
  const st = row.shortTermNetGrams ?? 0;
  return row.totalOutstandingGrams > st + 1;
}

/**
 * Outstanding yarn still required on knitting queue lines whose yarn issue is not completed.
 * Shared by the short-term storage drawer and the Reports → Yarn Demand page.
 */
const YarnPendingSummaryPanel: React.FC<YarnPendingSummaryPanelProps> = ({
  variant = "default",
  active = true,
  onClose,
  layout = "drawer",
}) => {
  const isShortTermContext = variant === "shortTerm";
  const isPage = layout === "page";
  const titleId = isShortTermContext ? "yarn-st-transfer-required-title" : "yarn-summary-drawer-title";
  const [tab, setTab] = useState<TabId>("yarn");
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<YarnIssuePendingSummary | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const summary = await getYarnIssuePendingSummary();
      setData(summary);
    } catch (e) {
      console.error(e);
      toast.error(e instanceof Error ? e.message : "Failed to load yarn summary");
      setData(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!active) return;
    void load();
  }, [active, load]);

  const TitleTag = isPage ? "h1" : "h2";

  return (
    <div className={isPage ? "flex flex-col" : "flex flex-col h-full min-h-0"}>
      <div className="flex-shrink-0 px-4 py-3 border-b border-gray-200 flex items-center justify-between gap-3 bg-gray-50/80">
        <div className="min-w-0">
          <TitleTag id={titleId} className="text-sm font-bold text-gray-900 truncate">
            {isShortTermContext ? "Transfer required — yarn demand" : "Yarn summary (pending issue)"}
          </TitleTag>
          <p className="text-[10px] text-gray-500 mt-0.5">
            {isShortTermContext
              ? "Knitting queue still needs this yarn (yarn issue not completed). Compare Outstanding to ST stock — transfer from LT or receive more when ST is short."
              : "Queue rows without completed yarn issue · outstanding = BOM required − issued · ST stock = available cones on short-term racks (same logic as live inventory)"}
          </p>
        </div>
        {onClose ? (
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 inline-flex items-center justify-center rounded-md p-1.5 text-gray-700 hover:bg-gray-100 transition-colors"
            aria-label={isShortTermContext ? "Close transfer required summary" : "Close yarn summary"}
          >
            <i className="ri-close-line text-xl leading-none" />
          </button>
        ) : null}
      </div>

      <div className="px-4 py-2 border-b border-gray-100 flex gap-2 shrink-0">
        <button
          type="button"
          onClick={() => setTab("yarn")}
          className={`px-3 py-1.5 text-[11px] font-bold rounded border transition-colors ${
            tab === "yarn"
              ? "border-purple-500 bg-purple-50 text-purple-800"
              : "border-gray-200 text-gray-600 hover:bg-gray-50"
          }`}
          aria-pressed={tab === "yarn"}
        >
          By yarn
        </button>
        <button
          type="button"
          onClick={() => setTab("order")}
          className={`px-3 py-1.5 text-[11px] font-bold rounded border transition-colors ${
            tab === "order"
              ? "border-purple-500 bg-purple-50 text-purple-800"
              : "border-gray-200 text-gray-600 hover:bg-gray-50"
          }`}
          aria-pressed={tab === "order"}
        >
          By order
        </button>
        <button
          type="button"
          onClick={() => {
            if (!data || (data.byYarn.length === 0 && data.byOrder.length === 0)) {
              toast.error("No yarn demand to export");
              return;
            }
            downloadYarnDemandExcel(data);
          }}
          disabled={loading || !data}
          className="ml-auto h-8 px-3 text-[11px] font-bold rounded bg-purple-600 text-white hover:bg-purple-700 disabled:opacity-40"
          aria-label="Export yarn demand to Excel"
        >
          Export Excel
        </button>
        <button
          type="button"
          onClick={() => void load()}
          disabled={loading}
          className="px-2 py-1.5 text-[11px] font-semibold text-purple-700 hover:bg-purple-50 rounded border border-transparent disabled:opacity-50"
          aria-label="Refresh summary"
        >
          <i className={`ri-refresh-line ${loading ? "animate-spin inline-block" : ""}`} /> Refresh
        </button>
      </div>

      {isShortTermContext && data && !loading && data.byYarn.length > 0 && (
        <div
          className="mx-4 mt-2 rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-[10px] text-amber-950 shrink-0"
          role="status"
        >
          <p className="font-bold m-0 mb-0.5 flex items-center gap-1.5">
            <i className="ri-error-warning-line text-amber-700" aria-hidden />
            Short-term action
          </p>
          <p className="m-0 text-amber-900/90 leading-snug">
            Rows marked <span className="font-semibold">Short on ST</span> need more net yarn on ST than is currently there — prioritize internal transfer from long-term or inbound so knitting can issue yarn.
          </p>
        </div>
      )}

      <div className={isPage ? "px-4 py-3" : "flex-1 min-h-0 overflow-auto px-4 py-3"}>
        {loading && !data ? (
          <div className="flex flex-col items-center justify-center py-16 text-gray-500 text-[11px]" role="status">
            <div className="animate-spin rounded-full h-8 w-8 border-2 border-purple-600 border-t-transparent mb-2" />
            Loading summary…
          </div>
        ) : data && data.byYarn.length === 0 && data.byOrder.length === 0 ? (
          <div className="text-center py-12 text-[11px] text-gray-500">
            <i className="ri-checkbox-circle-line text-3xl text-green-400 mb-2 block" aria-hidden />
            No outstanding yarn for pending queue lines, or no BOM data linked.
            {data.pendingLineCount > 0 && (
              <p className="mt-2 text-[10px] text-gray-400">
                {data.pendingLineCount} queue line(s); check skipped articles below if BOMs are missing.
              </p>
            )}
          </div>
        ) : data && tab === "yarn" ? (
          <div className="overflow-x-auto border border-gray-200 rounded-md">
            <table className="w-full text-[11px] border-collapse" aria-label="Transfer required yarn demand by yarn">
              <thead>
                <tr className="bg-gray-100 text-left text-gray-700">
                  <th className="px-2 py-2 font-bold border-b border-gray-200" scope="col">Yarn</th>
                  <th className="px-2 py-2 font-bold border-b border-gray-200 text-right" scope="col">Outstanding</th>
                  <th className="px-2 py-2 font-bold border-b border-gray-200 text-right hidden sm:table-cell" scope="col">Required</th>
                  <th className="px-2 py-2 font-bold border-b border-gray-200 text-right hidden sm:table-cell" scope="col">Issued</th>
                  <th
                    className="px-2 py-2 font-bold border-b border-gray-200 text-right"
                    scope="col"
                    title="Available cones on short-term (ST) racks — net weight (per yarn, warehouse-wide)"
                  >
                    ST stock
                  </th>
                </tr>
              </thead>
              <tbody>
                {data.byYarn.map((row) => (
                  <tr
                    key={row.yarnKey}
                    className={`border-b border-gray-100 hover:bg-gray-50/80 ${
                      isShortTermContext && isShortOnStVersusOutstanding(row) ? "bg-amber-50/50" : ""
                    }`}
                  >
                    <td className="px-2 py-2 align-top">
                      <div className="font-semibold text-gray-900 flex flex-wrap items-center gap-1">
                        <span>{row.yarnName}</span>
                        {isShortTermContext && isShortOnStVersusOutstanding(row) && (
                          <span className="inline-flex items-center rounded px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide bg-amber-200 text-amber-950 border border-amber-400/60">
                            Short on ST
                          </span>
                        )}
                      </div>
                      {row.yarnType && <div className="text-[10px] text-gray-500">{row.yarnType}</div>}
                    </td>
                    <td className="px-2 py-2 text-right font-bold text-purple-700 tabular-nums whitespace-nowrap">
                      {formatKgDisplay(row.totalOutstandingGrams)}
                    </td>
                    <td className="px-2 py-2 text-right text-gray-700 tabular-nums whitespace-nowrap hidden sm:table-cell">
                      {formatKgDisplay(row.totalRequiredGrams)}
                    </td>
                    <td className="px-2 py-2 text-right text-gray-600 tabular-nums whitespace-nowrap hidden sm:table-cell">
                      {formatKgDisplay(row.totalIssuedGrams)}
                    </td>
                    <td
                      className="px-2 py-2 text-right text-emerald-800 tabular-nums whitespace-nowrap"
                      title={
                        row.shortTermConeCount > 0
                          ? `${row.shortTermConeCount} cone(s) on ST racks (net)`
                          : "No available cones on ST racks for this yarn"
                      }
                    >
                      {formatKgDisplay(row.shortTermNetGrams ?? 0)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : data && tab === "order" ? (
          <div className="space-y-4">
            {data.byOrder.map((ord) => (
              <div key={ord.orderId} className="border border-gray-200 rounded-md overflow-hidden">
                <div className="px-2 py-1.5 bg-gray-50 border-b border-gray-200 text-[11px] font-bold text-gray-800">
                  {ord.orderNumber || ord.orderId}
                </div>
                <table className="w-full text-[10px] border-collapse" aria-label={`Outstanding yarn for order ${ord.orderNumber || ord.orderId}`}>
                  <thead>
                    <tr className="bg-white text-left text-gray-600">
                      <th className="px-2 py-1 font-semibold" scope="col">Article</th>
                      <th className="px-2 py-1 font-semibold" scope="col">Yarn</th>
                      <th className="px-2 py-1 font-semibold text-right" scope="col">Outstanding</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ord.lines.map((ln, idx) => (
                      <tr key={`${ord.orderId}-${ln.articleNumber}-${ln.yarnName}-${idx}`} className="border-t border-gray-100">
                        <td className="px-2 py-1.5 text-gray-800 whitespace-nowrap">{ln.articleNumber}</td>
                        <td className="px-2 py-1.5 text-gray-700">{ln.yarnName}</td>
                        <td className="px-2 py-1.5 text-right font-semibold text-purple-700 tabular-nums whitespace-nowrap">
                          {formatKgDisplay(ln.outstandingGrams)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}
          </div>
        ) : null}

        {data && data.skippedArticles.length > 0 && (
          <div className="mt-4 rounded-md border border-amber-200 bg-amber-50/60 p-3 text-[10px] text-amber-900">
            <p className="font-bold mb-1">Skipped articles (no BOM)</p>
            <ul className="list-disc pl-4 space-y-0.5">
              {data.skippedArticles.slice(0, 20).map((s, i) => (
                <li key={`${s.orderNumber}-${s.articleNumber}-${i}`}>
                  Order {s.orderNumber} · {s.articleNumber}: {s.reason}
                </li>
              ))}
            </ul>
            {data.skippedArticles.length > 20 && (
              <p className="mt-1 text-amber-800">+{data.skippedArticles.length - 20} more…</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default YarnPendingSummaryPanel;

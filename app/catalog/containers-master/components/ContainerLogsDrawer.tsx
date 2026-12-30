"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "react-hot-toast";
import {
  containersMasterService,
  type ContainerMaster,
  type ContainerMovementLog,
} from "@/shared/services/containersMasterService";

const PAGE_LIMIT = 200;
const MAX_PAGES = 25;

const EVENT_LABELS: Record<string, string> = {
  staged: "Staged",
  unstaged: "Unstaged",
  accept_snapshot: "Accept snapshot",
  accepted: "Accepted",
  accept_skipped: "Accept skipped",
  cleared: "Cleared",
  reset: "Reset",
};

const EVENT_STYLES: Record<string, string> = {
  staged: "bg-blue-50 text-blue-700",
  unstaged: "bg-slate-100 text-slate-700",
  accept_snapshot: "bg-indigo-50 text-indigo-700",
  accepted: "bg-emerald-50 text-emerald-700",
  accept_skipped: "bg-amber-50 text-amber-800",
  cleared: "bg-rose-50 text-rose-700",
  reset: "bg-orange-50 text-orange-800",
};

interface ContainerLogsDrawerProps {
  container: ContainerMaster | null;
  onClose: () => void;
}

/**
 * Format a ledger timestamp for the container logs table.
 * @param value ISO timestamp from the API
 */
function formatLogTime(value: string | undefined): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString();
}

/**
 * Display qty with a sign when the ledger recorded a delta.
 * @param value Quantity or delta
 */
function formatQty(value: number | undefined): string {
  if (value == null || Number.isNaN(Number(value))) return "—";
  return String(value);
}

/**
 * Side drawer listing every movement row for one container.
 */
export default function ContainerLogsDrawer({ container, onClose }: ContainerLogsDrawerProps) {
  const [logs, setLogs] = useState<ContainerMovementLog[]>([]);
  const [loading, setLoading] = useState(false);
  const [eventFilter, setEventFilter] = useState("");
  const [search, setSearch] = useState("");

  const loadLogs = useCallback(async () => {
    if (!container?._id) return;
    setLoading(true);
    try {
      const collected: ContainerMovementLog[] = [];
      let page = 1;
      let totalPages = 1;
      do {
        const data = await containersMasterService.getMovements({
          containerId: container._id,
          sortBy: "timestamp:desc",
          limit: PAGE_LIMIT,
          page,
        });
        collected.push(...(data.results || []));
        totalPages = Math.max(1, data.totalPages || 1);
        page += 1;
      } while (page <= totalPages && page <= MAX_PAGES);
      setLogs(collected);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load container logs");
      setLogs([]);
    } finally {
      setLoading(false);
    }
  }, [container?._id]);

  useEffect(() => {
    if (!container) {
      setLogs([]);
      setEventFilter("");
      setSearch("");
      return;
    }
    void loadLogs();
  }, [container, loadLogs]);

  const filteredLogs = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return logs.filter((row) => {
      if (eventFilter && row.event !== eventFilter) return false;
      if (!needle) return true;
      const haystack = [
        row.event,
        row.orderNumber,
        row.articleNumber,
        row.productName,
        row.vendorName,
        row.floor,
        row.userName,
        row.userId,
        row.remarks,
        String(row.qtyOnBag ?? ""),
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(needle);
    });
  }, [logs, eventFilter, search]);

  if (!container) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-labelledby="container-logs-title">
      <button type="button" className="absolute inset-0 bg-black/50" aria-label="Close container logs" onClick={onClose} />
      <aside className="relative w-full max-w-4xl bg-white shadow-xl flex flex-col h-full overflow-hidden">
        <div className="flex justify-between items-start gap-3 p-[10px] border-b border-gray-200">
          <div>
            <h2 id="container-logs-title" className="text-sm font-bold text-gray-800">
              Container logs — {container.containerName || container.barcode}
            </h2>
            <p className="text-[11px] text-gray-500 mt-0.5 font-mono">{container.barcode}</p>
            <p className="text-[11px] text-gray-500">
              {logs.length} {logs.length === 1 ? "movement" : "movements"} recorded. Use this history if a bag needs to be rolled back.
            </p>
          </div>
          <button type="button" onClick={onClose} className="text-gray-500 hover:text-gray-700 p-1" aria-label="Close logs">
            <i className="ri-close-line text-lg" aria-hidden />
          </button>
        </div>

        <div className="p-[10px] flex flex-wrap items-center gap-2 border-b border-gray-100">
          <label className="sr-only" htmlFor="container-logs-search">
            Search container logs
          </label>
          <input
            id="container-logs-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order, article, who..."
            className="bg-white border border-gray-200 px-3 py-1.5 text-[11px] rounded focus:ring-0 focus:border-purple-300 w-56 placeholder:text-gray-400 font-medium"
          />
          <label className="sr-only" htmlFor="container-logs-event">
            Filter by event
          </label>
          <select
            id="container-logs-event"
            value={eventFilter}
            onChange={(e) => setEventFilter(e.target.value)}
            className="bg-white border border-gray-200 text-[#495057] text-[11px] font-medium rounded px-3 py-1.5 focus:ring-0 focus:border-gray-300"
          >
            <option value="">All events</option>
            {Object.entries(EVENT_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => void loadLogs()}
            disabled={loading}
            className="flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-bold rounded border bg-white text-purple-700 border-purple-200 hover:bg-purple-50 disabled:opacity-50"
          >
            <i className={`ri-refresh-line text-xs ${loading ? "animate-spin" : ""}`} aria-hidden />
            Refresh
          </button>
        </div>

        <div className="flex-1 overflow-auto">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-16">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mb-4 opacity-50" />
              <p className="text-[10px] text-gray-400 font-bold tracking-[0.2em] uppercase">Loading logs</p>
            </div>
          ) : filteredLogs.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center px-4">
              <i className="ri-history-line text-2xl text-gray-300 mb-2" aria-hidden />
              <p className="text-[12px] font-medium text-gray-500">No logs for this container yet.</p>
            </div>
          ) : (
            <table className="w-full border-collapse">
              <thead className="sticky top-0 bg-gray-50 z-10">
                <tr>
                  <th className="px-2 py-2 text-left text-[10px] font-bold text-[#495057] uppercase tracking-wider border-b border-gray-200">Time</th>
                  <th className="px-2 py-2 text-left text-[10px] font-bold text-[#495057] uppercase tracking-wider border-b border-gray-200">Event</th>
                  <th className="px-2 py-2 text-left text-[10px] font-bold text-[#495057] uppercase tracking-wider border-b border-gray-200">Order</th>
                  <th className="px-2 py-2 text-left text-[10px] font-bold text-[#495057] uppercase tracking-wider border-b border-gray-200">Article</th>
                  <th className="px-2 py-2 text-right text-[10px] font-bold text-[#495057] uppercase tracking-wider border-b border-gray-200">Qty</th>
                  <th className="px-2 py-2 text-right text-[10px] font-bold text-[#495057] uppercase tracking-wider border-b border-gray-200">Delta</th>
                  <th className="px-2 py-2 text-left text-[10px] font-bold text-[#495057] uppercase tracking-wider border-b border-gray-200">Floor</th>
                  <th className="px-2 py-2 text-left text-[10px] font-bold text-[#495057] uppercase tracking-wider border-b border-gray-200">Who</th>
                  <th className="px-2 py-2 text-left text-[10px] font-bold text-[#495057] uppercase tracking-wider border-b border-gray-200">Remarks</th>
                </tr>
              </thead>
              <tbody>
                {filteredLogs.map((row, idx) => (
                  <tr key={row._id || row.id || `${row.timestamp}-${idx}`} className="hover:bg-gray-50/70">
                    <td className="px-2 py-2 text-[11px] text-gray-700 whitespace-nowrap border-b border-gray-100">
                      {formatLogTime(row.timestamp)}
                    </td>
                    <td className="px-2 py-2 border-b border-gray-100">
                      <span className={`inline-flex px-1.5 py-0.5 text-[9px] font-bold rounded uppercase tracking-tight ${EVENT_STYLES[row.event] || "bg-gray-100 text-gray-600"}`}>
                        {EVENT_LABELS[row.event] || row.event}
                      </span>
                    </td>
                    <td className="px-2 py-2 text-[11px] font-medium text-gray-800 border-b border-gray-100">
                      <div>{row.orderNumber || "—"}</div>
                      {row.vendorName ? <div className="text-[10px] text-gray-400">{row.vendorName}</div> : null}
                    </td>
                    <td className="px-2 py-2 text-[11px] font-medium text-gray-800 border-b border-gray-100">
                      <div>{row.articleNumber || "—"}</div>
                      {row.productName ? <div className="text-[10px] text-gray-400">{row.productName}</div> : null}
                    </td>
                    <td className="px-2 py-2 text-[11px] text-right font-medium text-gray-900 border-b border-gray-100">{formatQty(row.qtyOnBag)}</td>
                    <td className="px-2 py-2 text-[11px] text-right text-gray-700 border-b border-gray-100">{formatQty(row.qtyDelta)}</td>
                    <td className="px-2 py-2 text-[11px] text-gray-700 border-b border-gray-100">{row.floor || "—"}</td>
                    <td className="px-2 py-2 text-[11px] text-gray-800 border-b border-gray-100">
                      <div className="font-medium">{row.userName || row.userId || "—"}</div>
                      {row.userEmail ? <div className="text-[10px] text-gray-400">{row.userEmail}</div> : null}
                    </td>
                    <td className="px-2 py-2 text-[11px] text-gray-500 border-b border-gray-100 max-w-[180px] truncate" title={row.remarks || ""}>
                      {row.remarks || "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </aside>
    </div>
  );
}

"use client";

import Link from "next/link";
import React, { useCallback, useEffect, useState } from "react";
import {
  getWarehouseReportsDashboard,
  type WarehousePanelWindow,
  type WarehouseReportsDashboard as DashboardData,
} from "@/shared/services/warehouseReportsDashboardService";
import ChartsSection from "./ChartsSection";
import DateRangeBar from "./DateRangeBar";
import { istToday, monthStart } from "./format";
import KpiGrid from "./KpiGrid";
import ReportCards from "./ReportCards";
import SectionInfo from "./SectionInfo";
import SummaryTables from "./SummaryTables";

/**
 * One line when a report had to leave the selected dates to find rows.
 * @param label Report name
 * @param window Panel window
 */
function windowNote(label: string, window: WarehousePanelWindow | undefined): string {
  if (!window?.shifted) return "";
  return `${label} is using ${window.from} to ${window.to}. Nothing was posted from ${window.requestedFrom} to ${window.requestedTo}.`;
}

/**
 * Warehouse Dashboard: KPIs, charts, and tables for the four warehouse reports.
 */
export default function WarehouseReportsDashboard() {
  const today = istToday();
  const [from, setFrom] = useState(() => monthStart(today));
  const [to, setTo] = useState(today);
  const [refreshNonce, setRefreshNonce] = useState(0);
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async (signal: AbortSignal) => {
    setLoading(true);
    setError("");
    try {
      const response = await getWarehouseReportsDashboard(from, to, signal);
      if (signal.aborted) return;
      if (!response.success) {
        setError(response.error?.message || "Failed to load the warehouse dashboard");
        return;
      }
      setData(response.data);
    } catch (err) {
      if (signal.aborted || (err instanceof Error && err.name === "AbortError")) return;
      setError(err instanceof Error ? err.message : "Failed to load the warehouse dashboard");
    } finally {
      if (!signal.aborted) setLoading(false);
    }
  }, [from, to]);

  useEffect(() => {
    const controller = new AbortController();
    void load(controller.signal);
    return () => controller.abort();
  }, [load, refreshNonce]);

  const notes = [
    windowNote("Inward", data?.windows.inward),
    windowNote("Order fulfilment", data?.windows.fulfilment),
    windowNote("Returns", data?.windows.returns),
  ].filter(Boolean);

  return (
    <div className="space-y-5 p-4 md:p-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex items-center gap-1">
            <h1 className="text-xl font-semibold text-gray-900">Warehouse Dashboard</h1>
            <SectionInfo id="dashboard" />
          </div>
          <p className="mt-1 text-sm text-gray-500">
            Summaries from Warehouse stock, Inward, Order fulfilment, and the Return report.
          </p>
        </div>
        <Link href="/warehouse-management/reports?tab=warehouse-stock" className="text-sm font-medium text-violet-700 hover:text-violet-900">
          Warehouse reports
        </Link>
      </header>

      <DateRangeBar
        from={from}
        to={to}
        loading={loading}
        onChange={(nextFrom, nextTo) => {
          setFrom(nextFrom);
          setTo(nextTo);
        }}
        onRefresh={() => setRefreshNonce((value) => value + 1)}
      />

      {error ? (
        <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{error}</p>
      ) : null}

      {data?.errors?.length ? (
        <ul className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900" role="status">
          {data.errors.map((item) => (
            <li key={item.panel}>{item.panel}: {item.message}</li>
          ))}
        </ul>
      ) : null}

      {notes.length ? (
        <ul className="rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-700" role="status">
          {notes.map((note) => <li key={note}>{note}</li>)}
        </ul>
      ) : null}

      <KpiGrid data={data} loading={loading} />

      {data ? (
        <>
          <ReportCards data={data} />
          <ChartsSection data={data} />
          <SummaryTables data={data} />
        </>
      ) : null}
    </div>
  );
}

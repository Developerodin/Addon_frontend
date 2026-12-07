"use client";

import Link from "next/link";
import React, { useCallback, useEffect, useState } from "react";
import {
  getYarnReportsDashboard,
  type YarnReportsDashboard as DashboardData,
} from "@/shared/services/yarnReportsDashboardService";
import ChartsSection from "./ChartsSection";
import DateRangeBar from "./DateRangeBar";
import { istToday, monthStart } from "./format";
import KpiGrid from "./KpiGrid";
import ReportCards from "./ReportCards";
import SectionInfo from "./SectionInfo";
import SummaryTables from "./SummaryTables";

/**
 * Yarn Dashboard: KPIs, charts, and tables for the five yarn reports.
 */
export default function YarnReportsDashboard() {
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
      const response = await getYarnReportsDashboard(from, to, signal);
      if (signal.aborted) return;
      if (!response.success) {
        setError(response.error?.message || "Failed to load the yarn dashboard");
        return;
      }
      setData(response.data);
    } catch (err) {
      if (signal.aborted || (err instanceof Error && err.name === "AbortError")) return;
      setError(err instanceof Error ? err.message : "Failed to load the yarn dashboard");
    } finally {
      if (!signal.aborted) setLoading(false);
    }
  }, [from, to]);

  useEffect(() => {
    const controller = new AbortController();
    void load(controller.signal);
    return () => controller.abort();
  }, [load, refreshNonce]);

  useEffect(() => {
    const applied = data?.appliedRange;
    if (!applied?.shifted) return;
    if (applied.from === from && applied.to === to) return;
    setFrom(applied.from);
    setTo(applied.to);
  }, [data, from, to]);

  const appliedNote = data?.appliedRange?.shifted
    ? `No yarn POs or transactions from ${data.appliedRange.requestedFrom} to ${data.appliedRange.requestedTo}. Showing ${data.appliedRange.from} to ${data.appliedRange.to}, the latest 30 days that have them.`
    : "";

  const stockNote = data?.stock.clamped && !data?.appliedRange?.shifted
    ? `Stock report is using ${data.stock.from} to ${data.stock.to}. There is no closing snapshot through ${data.range.to}.`
    : "";

  return (
    <div className="space-y-5 p-4 md:p-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex items-center gap-1">
            <h1 className="text-xl font-semibold text-gray-900">Yarn Dashboard</h1>
            <SectionInfo id="dashboard" />
          </div>
          <p className="mt-1 text-sm text-gray-500">
            Summaries from Yarn Demand, Live Inventory, the stock report, PO Analytics, and Yarn Analytics.
          </p>
        </div>
        <Link href="/yarn-management/dashboard" className="text-sm font-medium text-violet-700 hover:text-violet-900">
          Live inventory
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

      {appliedNote ? (
        <p className="rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-700" role="status">{appliedNote}</p>
      ) : null}

      {stockNote ? (
        <p className="rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-700" role="status">{stockNote}</p>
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

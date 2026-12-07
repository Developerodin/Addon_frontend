"use client";

import Link from "next/link";
import React, { useCallback, useEffect, useState } from "react";
import {
  getArticleReportsDashboard,
  type ArticleReportsDashboard as DashboardData,
} from "@/shared/services/articleReportsDashboardService";
import ArticlePicker from "./ArticlePicker";
import ChartsSection from "./ChartsSection";
import FloorHolding from "./FloorHolding";
import KpiGrid from "./KpiGrid";
import ReportCards from "./ReportCards";
import SectionInfo from "./SectionInfo";
import SummaryTables from "./SummaryTables";

/**
 * Article Dashboard: the Article reports screen as KPIs, charts, and a table.
 */
export default function ArticleReportsDashboard() {
  const [refreshNonce, setRefreshNonce] = useState(0);
  const [factoryCode, setFactoryCode] = useState("");
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async (signal: AbortSignal) => {
    setLoading(true);
    setError("");
    try {
      const response = await getArticleReportsDashboard(factoryCode, signal);
      if (signal.aborted) return;
      if (!response.success) {
        setError(response.error?.message || "Failed to load the article dashboard");
        return;
      }
      setData(response.data);
    } catch (err) {
      if (signal.aborted || (err instanceof Error && err.name === "AbortError")) return;
      setError(err instanceof Error ? err.message : "Failed to load the article dashboard");
    } finally {
      if (!signal.aborted) setLoading(false);
    }
  }, [factoryCode]);

  useEffect(() => {
    const controller = new AbortController();
    void load(controller.signal);
    return () => controller.abort();
  }, [load, refreshNonce]);

  return (
    <div className="space-y-5 p-4 md:p-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex items-center gap-1">
            <h1 className="text-xl font-semibold text-gray-900">Article Dashboard</h1>
            <SectionInfo id="dashboard" />
          </div>
          <p className="mt-1 text-sm text-gray-500">Live snapshot of Article reports. This report has no date range.</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setRefreshNonce((value) => value + 1)}
            disabled={loading}
            className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-60"
          >
            {loading ? "Refreshing" : "Refresh"}
          </button>
          <Link href="/reports/article-reports" className="text-sm font-medium text-violet-700 hover:text-violet-900">
            Article reports
          </Link>
        </div>
      </header>

      {error ? (
        <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>
      ) : null}

      <ArticlePicker data={data} factoryCode={factoryCode} loading={loading} onSelect={setFactoryCode} />
      <KpiGrid data={data} loading={loading} />
      {data ? (
        <>
          <FloorHolding floors={data.floors} />
          <ReportCards data={data} />
          <ChartsSection data={data} />
          <SummaryTables data={data} onSelect={setFactoryCode} />
        </>
      ) : null}
    </div>
  );
}

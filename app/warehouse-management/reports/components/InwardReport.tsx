"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { whmsInwardReceive, type WhmsInwardReceiveRow } from "@/shared/services/whmsService";
import { downloadInwardReportExcel } from "../warehouseReportExport";
import { collectWhmsPages, dayBound, defaultFromDate, localIsoDate, WHMS_REPORT_PAGE_LIMIT } from "../warehouseReportLoad";
import { REPORT_FIELD, REPORT_LABEL, REPORT_TD, ReportSelect, ReportStats, ReportTable, formatQty, formatStamp, matchesQuery, pageSlice } from "./reportUi";
import { displayCode, inwardOrderNumber } from "./warehouseReportRows";

/**
 * Inward receive lines for a date range, from production and vendor sources.
 */
export default function InwardReport() {
  const [dateFrom, setDateFrom] = useState(defaultFromDate);
  const [dateTo, setDateTo] = useState(() => localIsoDate(new Date()));
  const [source, setSource] = useState<"" | "production" | "vendor">("");
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [rows, setRows] = useState<WhmsInwardReceiveRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [truncated, setTruncated] = useState(false);
  const [page, setPage] = useState(1);

  const load = useCallback(async (from: string, to: string, nextSource: string, nextStatus: string) => {
    if (!from || !to || from > to) {
      setError("From date has to be on or before the to date.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const pageResult = await collectWhmsPages((pageNumber) =>
        whmsInwardReceive.list({
          dateField: "receivedAt",
          dateFrom: dayBound(from, false),
          dateTo: dayBound(to, true),
          ...(nextSource ? { inwardSource: nextSource } : {}),
          ...(nextStatus ? { status: nextStatus } : {}),
          page: pageNumber,
          limit: WHMS_REPORT_PAGE_LIMIT,
          sortBy: "receivedAt:desc",
        }),
      );
      setRows(pageResult.rows);
      setTruncated(pageResult.truncated);
      setPage(1);
    } catch (err) {
      setRows([]);
      setError(err instanceof Error ? err.message : "Failed to load the inward report");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load(dateFrom, dateTo, "", "");
  }, [load]);

  const filtered = useMemo(
    () =>
      rows.filter((row) =>
        matchesQuery(search, [row.articleNumber, row.vendorCode, row.styleCode, row.brand, inwardOrderNumber(row), row.status, row.inwardSource]),
      ),
    [rows, search],
  );

  useEffect(() => {
    setPage(1);
  }, [search]);

  const totals = useMemo(
    () =>
      filtered.reduce(
        (sum, row) => ({
          factory: sum.factory + (row.QuantityFromFactory || 0),
          received: sum.received + (row.receivedQuantity || 0),
        }),
        { factory: 0, received: 0 },
      ),
    [filtered],
  );

  const visible = pageSlice(filtered, page, 25);

  return (
    <div className="px-[10px] py-[10px] space-y-3">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[15px] font-bold text-gray-900">Inward report</h1>
          <p className="text-[11px] text-gray-500">Received lines from production and vendor, filtered on received date.</p>
        </div>
        <button
          type="button"
          className="h-8 px-3 text-[11px] font-bold rounded bg-purple-600 text-white hover:bg-purple-700 disabled:opacity-40"
          onClick={() => downloadInwardReportExcel(filtered)}
          disabled={filtered.length === 0 || loading}
          aria-label="Export inward report to Excel"
        >
          Export Excel
        </button>
      </header>
      <form
        className="flex flex-wrap items-end gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          void load(dateFrom, dateTo, source, status);
        }}
      >
        <label className={`${REPORT_LABEL} w-[148px]`}>
          <span>From</span>
          <input type="date" value={dateFrom} onChange={(event) => setDateFrom(event.target.value)} className={REPORT_FIELD} aria-label="Inward from date" />
        </label>
        <label className={`${REPORT_LABEL} w-[148px]`}>
          <span>To</span>
          <input type="date" value={dateTo} onChange={(event) => setDateTo(event.target.value)} className={REPORT_FIELD} aria-label="Inward to date" />
        </label>
        <ReportSelect label="Source" widthClass="w-[150px]" value={source} onChange={(event) => setSource(event.target.value as typeof source)} aria-label="Inward source">
          <option value="">All</option>
          <option value="production">Production</option>
          <option value="vendor">Vendor</option>
        </ReportSelect>
        <ReportSelect label="Status" widthClass="w-[150px]" value={status} onChange={(event) => setStatus(event.target.value)} aria-label="Inward status">
          <option value="">All</option>
          <option value="pending">Pending</option>
          <option value="accepted">Accepted</option>
          <option value="rejected">Rejected</option>
          <option value="onhold">On hold</option>
        </ReportSelect>
        <label className={`${REPORT_LABEL} flex-1 min-w-[180px]`}>
          <span>Search</span>
          <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Article, style, order" className={REPORT_FIELD} aria-label="Search inward report" />
        </label>
        <button type="submit" className="h-8 px-4 text-[11px] font-bold rounded bg-purple-600 text-white hover:bg-purple-700 disabled:opacity-40" disabled={loading}>
          {loading ? "Loading…" : "Apply"}
        </button>
      </form>
      {error ? <div className="p-2.5 rounded border border-red-200 bg-red-50 text-red-700 text-[11px]" role="alert">{error}</div> : null}
      {truncated ? <div className="p-2.5 rounded border border-amber-200 bg-amber-50 text-amber-800 text-[11px]" role="status">This range is larger than 8,000 lines. Narrow the dates.</div> : null}
      <ReportStats
        items={[
          { label: "Lines", value: formatQty(filtered.length) },
          { label: "Factory qty", value: formatQty(totals.factory) },
          { label: "Received qty", value: formatQty(totals.received) },
          { label: "Gap", value: formatQty(totals.factory - totals.received) },
        ]}
      />
      <ReportTable
        label="Inward report"
        columns={["Received", "Source", "Article", "Style", "Brand", "Order", "Factory", "Received", "Status"]}
        loading={loading}
        empty="No inward lines"
        page={page}
        pageSize={25}
        total={filtered.length}
        onPageChange={setPage}
        rows={visible.map((row) => (
          <tr key={row.id}>
            <td className={REPORT_TD}>{formatStamp(row.receivedAt || row.createdAt)}</td>
            <td className={REPORT_TD}>{row.inwardSource || "—"}</td>
            <td className={`${REPORT_TD} font-semibold`}>{row.articleNumber || "—"}</td>
            <td className={REPORT_TD}>{displayCode(row.styleCode)}</td>
            <td className={REPORT_TD}>{row.brand || "—"}</td>
            <td className={REPORT_TD}>{inwardOrderNumber(row) || "—"}</td>
            <td className={`${REPORT_TD} text-right`}>{formatQty(row.QuantityFromFactory)}</td>
            <td className={`${REPORT_TD} text-right`}>{formatQty(row.receivedQuantity)}</td>
            <td className={REPORT_TD}>{row.status || "—"}</td>
          </tr>
        ))}
      />
    </div>
  );
}

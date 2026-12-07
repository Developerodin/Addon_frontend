"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { whmsReturns, type WarehouseReturn, type WarehouseReturnType } from "@/shared/services/whmsFulfilmentService";
import { downloadReturnReportExcel } from "../warehouseReportExport";
import { collectWhmsPages, defaultFromDate, localIsoDate, stampInRange, WHMS_REPORT_PAGE_LIMIT } from "../warehouseReportLoad";
import { REPORT_FIELD, REPORT_LABEL, REPORT_TD, ReportSelect, ReportStats, ReportTable, formatQty, formatStamp, matchesQuery, pageSlice } from "./reportUi";
import { returnQty } from "./warehouseReportRows";

const REASON_LABEL: Record<string, string> = {
  damage: "Damage",
  "wrong-item": "Wrong item",
  "size-issue": "Size issue",
  "delivery-issue": "Delivery issue",
  "courier-rto": "Courier RTO",
  other: "Other",
};

/**
 * RTO and RTV returns. Date is applied locally because the returns API has no date query.
 */
export default function ReturnReport() {
  const [dateFrom, setDateFrom] = useState(defaultFromDate);
  const [dateTo, setDateTo] = useState(() => localIsoDate(new Date()));
  const [appliedFrom, setAppliedFrom] = useState(defaultFromDate);
  const [appliedTo, setAppliedTo] = useState(() => localIsoDate(new Date()));
  const [type, setType] = useState<"" | WarehouseReturnType>("");
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [rows, setRows] = useState<WarehouseReturn[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [truncated, setTruncated] = useState(false);
  const [page, setPage] = useState(1);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const pageResult = await collectWhmsPages((pageNumber) =>
        whmsReturns.list({ page: pageNumber, limit: WHMS_REPORT_PAGE_LIMIT }),
      );
      setRows(pageResult.rows);
      setTruncated(pageResult.truncated);
    } catch (err) {
      setRows([]);
      setError(err instanceof Error ? err.message : "Failed to load the return report");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = useMemo(() => {
    return rows.filter((row) => {
      if (type && row.type !== type) return false;
      if (status && row.status !== status) return false;
      if (row.createdAt && !stampInRange(row.createdAt, appliedFrom, appliedTo)) return false;
      return matchesQuery(search, [row.returnNumber, row.orderNumber, row.invoiceNumber, row.clientName, row.reason, row.status]);
    });
  }, [rows, type, status, appliedFrom, appliedTo, search]);

  useEffect(() => {
    setPage(1);
  }, [search, type, status, appliedFrom, appliedTo]);

  const totals = useMemo(
    () =>
      filtered.reduce(
        (sum, row) => {
          const qty = returnQty(row);
          return { invoice: sum.invoice + qty.invoice, scanned: sum.scanned + qty.scanned, rto: sum.rto + (row.type === "rto" ? 1 : 0) };
        },
        { invoice: 0, scanned: 0, rto: 0 },
      ),
    [filtered],
  );

  const visible = pageSlice(filtered, page, 25);

  return (
    <div className="px-[10px] py-[10px] space-y-3">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[15px] font-bold text-gray-900">Return report</h1>
          <p className="text-[11px] text-gray-500">RTO and RTV against invoices. Rows with no created date stay in every range.</p>
        </div>
        <button
          type="button"
          className="h-8 px-3 text-[11px] font-bold rounded bg-purple-600 text-white hover:bg-purple-700 disabled:opacity-40"
          onClick={() => downloadReturnReportExcel(filtered)}
          disabled={filtered.length === 0 || loading}
          aria-label="Export return report to Excel"
        >
          Export Excel
        </button>
      </header>
      <form
        className="flex flex-wrap items-end gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          if (dateFrom > dateTo) {
            setError("From date has to be on or before the to date.");
            return;
          }
          setError("");
          setAppliedFrom(dateFrom);
          setAppliedTo(dateTo);
        }}
      >
        <label className={`${REPORT_LABEL} w-[148px]`}>
          <span>From</span>
          <input type="date" value={dateFrom} onChange={(event) => setDateFrom(event.target.value)} className={REPORT_FIELD} aria-label="Return from date" />
        </label>
        <label className={`${REPORT_LABEL} w-[148px]`}>
          <span>To</span>
          <input type="date" value={dateTo} onChange={(event) => setDateTo(event.target.value)} className={REPORT_FIELD} aria-label="Return to date" />
        </label>
        <ReportSelect label="Type" widthClass="w-[140px]" value={type} onChange={(event) => setType(event.target.value as "" | WarehouseReturnType)} aria-label="Return type">
          <option value="">All</option>
          <option value="rto">RTO</option>
          <option value="rtv">RTV</option>
        </ReportSelect>
        <ReportSelect label="Status" widthClass="w-[190px]" value={status} onChange={(event) => setStatus(event.target.value)} aria-label="Return status">
          <option value="">All</option>
          <option value="scanning">Scanning</option>
          <option value="pending-approval">Pending approval</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </ReportSelect>
        <label className={`${REPORT_LABEL} flex-1 min-w-[180px]`}>
          <span>Search</span>
          <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Return, order, invoice, client" className={REPORT_FIELD} aria-label="Search return report" />
        </label>
        <button type="submit" className="h-8 px-4 text-[11px] font-bold rounded bg-purple-600 text-white hover:bg-purple-700" disabled={loading}>
          Apply
        </button>
      </form>
      {error ? <div className="p-2.5 rounded border border-red-200 bg-red-50 text-red-700 text-[11px]" role="alert">{error}</div> : null}
      {truncated ? <div className="p-2.5 rounded border border-amber-200 bg-amber-50 text-amber-800 text-[11px]" role="status">Showing the first 8,000 returns.</div> : null}
      <ReportStats
        items={[
          { label: "Returns", value: formatQty(filtered.length) },
          { label: "RTO", value: formatQty(totals.rto) },
          { label: "Invoice qty", value: formatQty(totals.invoice) },
          { label: "Scanned", value: formatQty(totals.scanned) },
        ]}
      />
      <ReportTable
        label="Return report"
        columns={["Created", "Return", "Type", "Order", "Invoice", "Client", "Reason", "Status", "Invoice qty", "Scanned", "Verified"]}
        loading={loading}
        empty="No returns"
        page={page}
        pageSize={25}
        total={filtered.length}
        onPageChange={setPage}
        rows={visible.map((row) => {
          const qty = returnQty(row);
          return (
            <tr key={row.id}>
              <td className={REPORT_TD}>{formatStamp(row.createdAt)}</td>
              <td className={`${REPORT_TD} font-semibold`}>{row.returnNumber || "—"}</td>
              <td className={REPORT_TD}>{row.type?.toUpperCase() || "—"}</td>
              <td className={REPORT_TD}>{row.orderNumber || "—"}</td>
              <td className={REPORT_TD}>{row.invoiceNumber || "—"}</td>
              <td className={REPORT_TD}>{row.clientName || "—"}</td>
              <td className={REPORT_TD}>{REASON_LABEL[row.reason] || row.reason || "—"}</td>
              <td className={REPORT_TD}>{row.status || "—"}</td>
              <td className={`${REPORT_TD} text-right`}>{formatQty(qty.invoice)}</td>
              <td className={`${REPORT_TD} text-right`}>{formatQty(qty.scanned)}</td>
              <td className={`${REPORT_TD} text-right`}>{formatQty(qty.verified)}</td>
            </tr>
          );
        })}
      />
    </div>
  );
}

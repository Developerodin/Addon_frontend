"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  WAREHOUSE_ORDER_FLOW_STATUSES,
  warehouseOrderFlowStatusLabel,
  whmsWarehouseOrders,
  type WarehouseClientType,
  type WarehouseOrder,
  type WarehouseOrderFlowStatus,
} from "@/shared/services/whmsWarehouseOrderService";
import { downloadOrderFulfilmentExcel } from "../warehouseReportExport";
import { collectWhmsPages, dayBound, daysAgo, localIsoDate, WHMS_REPORT_PAGE_LIMIT } from "../warehouseReportLoad";
import { REPORT_FIELD, REPORT_LABEL, REPORT_TD, ReportSelect, ReportStats, ReportTable, formatQty, matchesQuery, pageSlice } from "./reportUi";
import { fulfilmentBucket, fulfilmentLabel, orderQty } from "./warehouseReportRows";

/**
 * Warehouse order pipeline for a date range: pending, fulfilled, and cancelled.
 */
export default function OrderFulfilmentReport() {
  const [dateFrom, setDateFrom] = useState(() => daysAgo(180));
  const [dateTo, setDateTo] = useState(() => localIsoDate(new Date()));
  const [clientType, setClientType] = useState<"" | WarehouseClientType>("");
  const [flowStatus, setFlowStatus] = useState<"" | WarehouseOrderFlowStatus>("");
  const [search, setSearch] = useState("");
  const [rows, setRows] = useState<WarehouseOrder[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [truncated, setTruncated] = useState(false);
  const [page, setPage] = useState(1);

  const load = useCallback(async (
    from: string,
    to: string,
    status: "" | WarehouseOrderFlowStatus,
    type: "" | WarehouseClientType,
  ) => {
    if (!from || !to || from > to) {
      setError("From date has to be on or before the to date.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const pageResult = await collectWhmsPages((pageNumber) =>
        whmsWarehouseOrders.list({
          dateFrom: dayBound(from, false),
          dateTo: dayBound(to, true),
          ...(status ? { flowStatus: status } : {}),
          ...(type ? { clientType: type } : {}),
          page: pageNumber,
          limit: WHMS_REPORT_PAGE_LIMIT,
          sortBy: "date:desc",
        }),
      );
      setRows(pageResult.rows);
      setTruncated(pageResult.truncated);
      setPage(1);
    } catch (err) {
      setRows([]);
      setError(err instanceof Error ? err.message : "Failed to load the order fulfilment report");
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
        matchesQuery(search, [row.orderNumber, row.addonOrderId, row.clientName, row.clientType, fulfilmentLabel(row), row.dispatch?.courierName, row.dispatch?.trackingNumber]),
      ),
    [rows, search],
  );

  useEffect(() => {
    setPage(1);
  }, [search]);

  const totals = useMemo(() => {
    return filtered.reduce(
      (sum, row) => {
        const bucket = fulfilmentBucket(row);
        return {
          qty: sum.qty + orderQty(row),
          fulfilled: sum.fulfilled + (bucket === "fulfilled" ? 1 : 0),
          pending: sum.pending + (bucket === "pending" ? 1 : 0),
          cancelled: sum.cancelled + (bucket === "cancelled" ? 1 : 0),
        };
      },
      { qty: 0, fulfilled: 0, pending: 0, cancelled: 0 },
    );
  }, [filtered]);

  const visible = pageSlice(filtered, page, 25);

  return (
    <div className="px-[10px] py-[10px] space-y-3">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[15px] font-bold text-gray-900">Order fulfilment report</h1>
          <p className="text-[11px] text-gray-500">Warehouse orders by pipeline stage. Fulfilled means dispatched, partial, pickup, or delivered.</p>
        </div>
        <button
          type="button"
          className="h-8 px-3 text-[11px] font-bold rounded bg-purple-600 text-white hover:bg-purple-700 disabled:opacity-40"
          onClick={() => downloadOrderFulfilmentExcel(filtered, fulfilmentLabel)}
          disabled={filtered.length === 0 || loading}
          aria-label="Export order fulfilment report to Excel"
        >
          Export Excel
        </button>
      </header>
      <form
        className="flex flex-wrap items-end gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          void load(dateFrom, dateTo, flowStatus, clientType);
        }}
      >
        <label className={`${REPORT_LABEL} w-[148px]`}>
          <span>From</span>
          <input type="date" value={dateFrom} onChange={(event) => setDateFrom(event.target.value)} className={REPORT_FIELD} aria-label="Fulfilment from date" />
        </label>
        <label className={`${REPORT_LABEL} w-[148px]`}>
          <span>To</span>
          <input type="date" value={dateTo} onChange={(event) => setDateTo(event.target.value)} className={REPORT_FIELD} aria-label="Fulfilment to date" />
        </label>
        <ReportSelect
          label="Type"
          widthClass="w-[160px]"
          value={clientType}
          onChange={(event) => setClientType(event.target.value as "" | WarehouseClientType)}
          aria-label="Fulfilment client type"
        >
          <option value="">All</option>
          <option value="Store">Store</option>
          <option value="Trade">Trade</option>
          <option value="Departmental">Departmental</option>
          <option value="Ecom">Ecom</option>
        </ReportSelect>
        <ReportSelect
          label="Status"
          widthClass="w-[210px]"
          value={flowStatus}
          onChange={(event) => setFlowStatus(event.target.value as "" | WarehouseOrderFlowStatus)}
          aria-label="Fulfilment status"
        >
          <option value="">All</option>
          {WAREHOUSE_ORDER_FLOW_STATUSES.map((status) => (
            <option key={status} value={status}>
              {warehouseOrderFlowStatusLabel(status)}
            </option>
          ))}
        </ReportSelect>
        <label className={`${REPORT_LABEL} flex-1 min-w-[180px]`}>
          <span>Search</span>
          <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Order, client, courier" className={REPORT_FIELD} aria-label="Search order fulfilment report" />
        </label>
        <button type="submit" className="h-8 px-4 text-[11px] font-bold rounded bg-purple-600 text-white hover:bg-purple-700 disabled:opacity-40" disabled={loading}>
          {loading ? "Loading…" : "Apply"}
        </button>
      </form>
      {error ? <div className="p-2.5 rounded border border-red-200 bg-red-50 text-red-700 text-[11px]" role="alert">{error}</div> : null}
      {truncated ? <div className="p-2.5 rounded border border-amber-200 bg-amber-50 text-amber-800 text-[11px]" role="status">This range is larger than 8,000 orders. Narrow the dates.</div> : null}
      <ReportStats
        items={[
          { label: "Orders", value: formatQty(filtered.length) },
          { label: "Qty", value: formatQty(totals.qty) },
          { label: "Fulfilled", value: formatQty(totals.fulfilled) },
          { label: "Pending / cancelled", value: `${formatQty(totals.pending)} / ${formatQty(totals.cancelled)}` },
        ]}
      />
      <ReportTable
        label="Order fulfilment report"
        columns={["Date", "Order", "Client", "Type", "Qty", "Status", "Dispatch"]}
        loading={loading}
        empty="No orders"
        page={page}
        pageSize={25}
        total={filtered.length}
        onPageChange={setPage}
        rows={visible.map((row) => (
          <tr key={row.id}>
            <td className={REPORT_TD}>{(row.date || "").slice(0, 10) || "—"}</td>
            <td className={`${REPORT_TD} font-semibold`}>{row.orderNumber || "—"}</td>
            <td className={REPORT_TD}>{row.clientName || "—"}</td>
            <td className={REPORT_TD}>{row.clientType || "—"}</td>
            <td className={`${REPORT_TD} text-right`}>{formatQty(orderQty(row))}</td>
            <td className={REPORT_TD}>{fulfilmentLabel(row)}</td>
            <td className={REPORT_TD}>{[row.dispatch?.courierName, row.dispatch?.trackingNumber].filter(Boolean).join(" · ") || "—"}</td>
          </tr>
        ))}
      />
    </div>
  );
}

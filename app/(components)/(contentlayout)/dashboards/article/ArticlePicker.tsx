"use client";

import React, { useEffect, useState } from "react";
import type { ArticleReportsDashboard } from "@/shared/services/articleReportsDashboardService";
import { formatGrade, formatQty, floorGroupLabel } from "./format";
import SectionInfo from "./SectionInfo";

interface ArticlePickerProps {
  data: ArticleReportsDashboard | null;
  factoryCode: string;
  loading: boolean;
  onSelect: (factoryCode: string) => void;
}

const NUM = "px-3 py-2 text-right font-medium whitespace-nowrap";
const NUM_CELL = "px-3 py-2 text-right tabular-nums whitespace-nowrap text-gray-900";

/**
 * Factory-code search and the selected article's floors. No date filter.
 */
export default function ArticlePicker({ data, factoryCode, loading, onSelect }: ArticlePickerProps) {
  const [draft, setDraft] = useState(factoryCode);
  const selected = data?.selected ?? null;
  const requested = (data?.factoryCode || factoryCode).trim();

  useEffect(() => {
    setDraft(factoryCode);
  }, [factoryCode]);

  return (
    <section aria-labelledby="article-picker-heading" className="space-y-4">
      <div className="flex items-center gap-1">
        <h2 id="article-picker-heading" className="text-sm font-semibold text-gray-900">Article snapshot</h2>
        <SectionInfo id="selected" />
      </div>
      <form
        className="flex flex-wrap items-end gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          onSelect(draft.trim());
        }}
      >
        <label className="block min-w-[16rem] flex-1">
          <span className="text-xs font-medium text-gray-600">Factory code</span>
          <input
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="A098"
            aria-label="Factory code"
            className="mt-1 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:ring-2 focus:ring-violet-500"
          />
        </label>
        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-violet-700 px-3 py-2 text-sm font-medium text-white hover:bg-violet-800 disabled:opacity-60"
        >
          {loading ? "Loading" : "Open article"}
        </button>
        {factoryCode ? (
          <button
            type="button"
            onClick={() => {
              setDraft("");
              onSelect("");
            }}
            className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Clear
          </button>
        ) : null}
      </form>

      {requested && !selected && !loading ? (
        <p role="status" className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
          No catalog article for {requested}.
        </p>
      ) : null}

      {selected ? (
        <article className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <header className="flex items-start justify-between gap-2 border-b border-gray-100 px-4 py-3">
            <div className="min-w-0">
              <h3 className="truncate text-sm font-semibold text-gray-900">
                {selected.factoryCode} · {selected.design}
              </h3>
              <p className="truncate text-xs text-gray-500">{selected.brand || "No brand"} · floors shown once</p>
            </div>
            <SectionInfo id="selected" />
          </header>
          <dl className="grid grid-cols-2 gap-3 px-4 py-3 sm:grid-cols-4 lg:grid-cols-8">
            {[
              ["Pipeline", selected.pipeline],
              ["Warehouse", selected.warehouseStock],
              ["QC", selected.qcPending],
              ["Production", selected.productionStock],
              ["Transit", selected.inTransit],
              ["Vendor", selected.vendorPending],
              ["Orders", selected.orderCount],
              ["Order qty", selected.orderPlannedQty],
            ].map(([label, value]) => (
              <div key={String(label)}>
                <dt className="text-[11px] uppercase tracking-wide text-gray-500">{label}</dt>
                <dd className="text-sm font-semibold tabular-nums text-gray-900">{formatQty(Number(value))}</dd>
              </div>
            ))}
          </dl>
          <div className="overflow-auto border-t border-gray-100">
            <table className="w-full table-fixed text-sm">
              <caption className="sr-only">Floor holding for the selected factory code</caption>
              <colgroup>
                <col className="w-[46%]" />
                <col className="w-[27%]" />
                <col className="w-[27%]" />
              </colgroup>
              <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="px-3 py-2 text-left font-medium">Floor</th>
                  <th className="px-3 py-2 text-left font-medium">Group</th>
                  <th className={NUM}>Holding</th>
                </tr>
              </thead>
              <tbody>
                {selected.floors.map((row) => (
                  <tr key={row.floor} className="border-t border-gray-100">
                    <td className="truncate px-3 py-2 text-gray-900">{row.label}</td>
                    <td className="px-3 py-2 text-gray-700">{floorGroupLabel(row.group)}</td>
                    <td className={NUM_CELL}>{formatQty(row.qty)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {selected.quality ? (
            <div className="overflow-auto border-t border-gray-100">
              <div className="flex items-start justify-between gap-2 px-4 py-3">
                <div>
                  <h4 className="text-sm font-semibold text-gray-900">M2, M3, M4</h4>
                  <p className="text-xs text-gray-500">
                    {formatQty(selected.quality.articles)} production articles. M2 on hand {formatQty(selected.quality.m2OnHand)}. M3 available {formatQty(selected.quality.m3Available)} of {formatQty(selected.quality.m3OnHand)}. M4 available {formatQty(selected.quality.m4Available)} of {formatQty(selected.quality.m4OnHand)}.
                  </p>
                </div>
                <SectionInfo id="quality" />
              </div>
              <table className="w-full table-fixed text-sm">
                <caption className="sr-only">M1, M2, M3, and M4 quantities for the selected factory code</caption>
                <colgroup>
                  <col className="w-[36%]" />
                  <col className="w-[16%]" />
                  <col className="w-[16%]" />
                  <col className="w-[16%]" />
                  <col className="w-[16%]" />
                </colgroup>
                <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                  <tr>
                    <th className="px-3 py-2 text-left font-medium">Floor</th>
                    <th className={NUM}>M1</th>
                    <th className={NUM}>M2</th>
                    <th className={NUM}>M3</th>
                    <th className={NUM}>M4</th>
                  </tr>
                </thead>
                <tbody>
                  {selected.quality.floors.map((row) => (
                    <tr key={row.floor} className="border-t border-gray-100">
                      <td className="truncate px-3 py-2 text-gray-900">{row.label}</td>
                      <td className={NUM_CELL}>{formatGrade(row.m1)}</td>
                      <td className={NUM_CELL}>{formatGrade(row.m2)}</td>
                      <td className={NUM_CELL}>{formatGrade(row.m3)}</td>
                      <td className={NUM_CELL}>{formatGrade(row.m4)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}
        </article>
      ) : null}
    </section>
  );
}

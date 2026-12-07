"use client";

import React from "react";
import { MAX_RANGE_DAYS, daySpan, istToday, monthStart, shiftIsoDate } from "./dates";
import SectionInfo from "./SectionInfo";

export interface DateRangeBarProps {
  from: string;
  to: string;
  loading: boolean;
  onChange: (from: string, to: string) => void;
  onRefresh: () => void;
}

interface Preset {
  id: string;
  label: string;
  range: () => { from: string; to: string };
}

const PRESETS: Preset[] = [
  {
    id: "7d",
    label: "7 days",
    range: () => {
      const to = istToday();
      return { from: shiftIsoDate(to, -6), to };
    },
  },
  {
    id: "30d",
    label: "30 days",
    range: () => {
      const to = istToday();
      return { from: shiftIsoDate(to, -29), to };
    },
  },
  {
    id: "month",
    label: "This month",
    range: () => {
      const to = istToday();
      return { from: monthStart(to), to };
    },
  },
];

/**
 * Inclusive IST date window. Output and backlog charts follow this range.
 * Order, stock, needle, and planning cards stay live snapshots.
 */
export default function DateRangeBar({ from, to, loading, onChange, onRefresh }: DateRangeBarProps) {
  const [draftFrom, setDraftFrom] = React.useState(from);
  const [draftTo, setDraftTo] = React.useState(to);
  const [formError, setFormError] = React.useState("");

  React.useEffect(() => {
    setDraftFrom(from);
    setDraftTo(to);
  }, [from, to]);

  /**
   * Applies a draft range after checking order and the 62-day cap.
   */
  const apply = (nextFrom: string, nextTo: string) => {
    if (!nextFrom || !nextTo) {
      setFormError("Pick both dates.");
      return;
    }
    if (nextFrom > nextTo) {
      setFormError("From has to be on or before to.");
      return;
    }
    const today = istToday();
    if (nextTo > today) {
      setFormError("To cannot be after today.");
      return;
    }
    if (daySpan(nextFrom, nextTo) > MAX_RANGE_DAYS) {
      setFormError(`Keep the range to ${MAX_RANGE_DAYS} days.`);
      return;
    }
    setFormError("");
    onChange(nextFrom, nextTo);
  };

  return (
    <form
      className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm"
      onSubmit={(event) => {
        event.preventDefault();
        apply(draftFrom, draftTo);
      }}
    >
      <div className="flex flex-wrap items-end gap-3">
        <label className="flex flex-col gap-1 text-xs font-medium text-gray-600">
          From
          <input
            type="date"
            value={draftFrom}
            max={draftTo || istToday()}
            onChange={(event) => setDraftFrom(event.target.value)}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900"
            aria-label="From date"
          />
        </label>
        <label className="flex flex-col gap-1 text-xs font-medium text-gray-600">
          To
          <input
            type="date"
            value={draftTo}
            min={draftFrom}
            max={istToday()}
            onChange={(event) => setDraftTo(event.target.value)}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900"
            aria-label="To date"
          />
        </label>
        <button
          type="submit"
          className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium text-white hover:bg-violet-700"
        >
          Apply
        </button>
        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          aria-label="Refresh dashboard"
        >
          {loading ? "Loading…" : "Refresh"}
        </button>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Date presets">
          {PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => {
                const next = preset.range();
                setDraftFrom(next.from);
                setDraftTo(next.to);
                apply(next.from, next.to);
              }}
              className="rounded-full border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-600 hover:border-violet-300 hover:text-violet-700"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>
      <p className="mt-3 flex items-center gap-1 text-xs text-gray-500">
        <span>
          The date range drives output, orders opened, and the backlog trend. Order status, stock,
          needles, and machine queues are live.
        </span>
        <SectionInfo id="dateRange" />
      </p>
      {formError ? (
        <p className="mt-2 text-xs text-red-600" role="alert">
          {formError}
        </p>
      ) : null}
    </form>
  );
}

"use client";

import React, { useEffect, useRef, useState } from "react";

/** Which tracker column the info button explains. */
export type TrackerHintKey = "qtyByFloor" | "totalQty" | "tillDispatch" | "toWarehouse";

const HINTS: Record<TrackerHintKey, { title: string; body: string }> = {
  qtyByFloor: {
    title: "Qty by floor",
    body: "Each chip is remaining qty still on that floor, added across every article. If remaining is 0, the chip shows received. If received is also 0, it shows transferred. Every floor is listed, including 0.",
  },
  totalQty: {
    title: "Total qty",
    body: "Planned quantity of every article on the order, added together. This is the order size, not what is left on a floor.",
  },
  tillDispatch: {
    title: "Till dispatch",
    body: "Remaining qty from Knitting through Dispatch, added together. Warehouse is not included. Received and transferred qty on a floor are not included.",
  },
  toWarehouse: {
    title: "To warehouse",
    body: "Qty the warehouse has received, added across every article. This is warehouse received, not qty transferred off dispatch.",
  },
};

/**
 * Column label plus an info button. Click opens where that number comes from.
 * @param label - Header text
 * @param hintKey - Which explanation to show
 * @param align - Popover hugs the right edge on the last columns
 */
export default function OrderTrackerColumnHint({
  label,
  hintKey,
  align = "left",
}: {
  label: string;
  hintKey: TrackerHintKey;
  align?: "left" | "right";
}) {
  const hint = HINTS[hintKey];
  const [open, setOpen] = useState(false);
  const [box, setBox] = useState({ top: 0, left: 0, right: 0 });
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return undefined;
    /**
     * Closes the hint when the click lands outside the button and the panel.
     * @param event - Document mousedown
     */
    const onPointer = (event: MouseEvent) => {
      const target = event.target as Node;
      if (buttonRef.current?.contains(target) || panelRef.current?.contains(target)) return;
      setOpen(false);
    };
    /**
     * Closes the hint on Escape.
     * @param event - Document keydown
     */
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  /**
   * Toggles the explanation and pins it under the icon.
   * @param event - Button click
   */
  const toggle = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    const rect = buttonRef.current?.getBoundingClientRect();
    if (rect) setBox({ top: rect.bottom + 6, left: rect.left, right: rect.right });
    setOpen((current) => !current);
  };

  return (
    <span className={`inline-flex items-center gap-0.5 ${align === "right" ? "justify-end" : ""}`}>
      {label}
      <button
        ref={buttonRef}
        type="button"
        className="inline-flex h-4 w-4 items-center justify-center rounded text-gray-400 hover:bg-purple-50 hover:text-purple-600 focus:outline-none focus:ring-2 focus:ring-purple-500"
        aria-label={`Where ${label} comes from`}
        aria-expanded={open}
        onClick={toggle}
      >
        <i className="ri-information-line text-[12px]" aria-hidden="true" />
      </button>
      {open ? (
        <div
          ref={panelRef}
          role="dialog"
          aria-label={hint.title}
          className="fixed z-50 w-72 rounded border border-gray-200 bg-white p-3 text-left text-[12px] font-normal normal-case tracking-normal text-gray-700 shadow-lg"
          style={
            align === "right"
              ? { top: box.top, right: Math.max(8, window.innerWidth - box.right) }
              : { top: box.top, left: Math.min(box.left, window.innerWidth - 300) }
          }
        >
          <p className="mb-1 font-semibold text-gray-900">{hint.title}</p>
          <p>{hint.body}</p>
        </div>
      ) : null}
    </span>
  );
}

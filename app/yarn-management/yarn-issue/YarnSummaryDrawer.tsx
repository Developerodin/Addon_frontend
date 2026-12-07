"use client";

import React from "react";
import YarnPendingSummaryPanel, {
  type YarnSummaryDrawerVariant,
} from "@/app/yarn-management/yarn-issue/YarnPendingSummaryPanel";

export type { YarnSummaryDrawerVariant };

export interface YarnSummaryDrawerProps {
  /** When true, panel is visible and data is (re)loaded. */
  open: boolean;
  /** Called when user closes the drawer (backdrop or close control). */
  onClose: () => void;
  /**
   * `shortTerm` — opened from ST storage: copy emphasizes transfer priority and flags rows where ST stock is below outstanding.
   */
  variant?: YarnSummaryDrawerVariant;
}

/**
 * Right-side drawer for outstanding yarn still required on knitting queue lines.
 * Short-term storage keeps this drawer. The same panel also renders on Reports → Yarn Demand.
 */
const YarnSummaryDrawer: React.FC<YarnSummaryDrawerProps> = ({ open, onClose, variant = "default" }) => {
  const isShortTermContext = variant === "shortTerm";
  const titleId = isShortTermContext ? "yarn-st-transfer-required-title" : "yarn-summary-drawer-title";

  if (!open) {
    return null;
  }

  return (
    <>
      <div
        className="fixed inset-0 bg-black bg-opacity-50 z-40 transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        className="fixed top-0 right-0 h-full w-full max-w-2xl bg-white shadow-2xl z-50 flex flex-col border-l border-gray-200"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        <YarnPendingSummaryPanel variant={variant} active={open} onClose={onClose} layout="drawer" />
      </div>
    </>
  );
};

export default YarnSummaryDrawer;

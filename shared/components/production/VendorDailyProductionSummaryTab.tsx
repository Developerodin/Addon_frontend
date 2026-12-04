"use client";

import React, { useCallback } from "react";
import { productionService } from "@/shared/services/productionService";
import DailyProductionSummaryTab, {
  type DailyProductionSummaryTabProps,
} from "./DailyProductionSummaryTab";

export type VendorDailyProductionSummaryTabProps = Pick<
  DailyProductionSummaryTabProps,
  "refreshNonce" | "onLoadingChange"
>;

/**
 * How each vendor row is calculated. Same rules as the factory report, on vendor floors.
 */
function VendorDailyProductionFormula() {
  return (
    <>
      <p>All days are IST calendar days (00:00–23:59, Asia/Kolkata). Future days are blank. All vendor POs are summed.</p>
      <p>
        <strong>Secondary Checking</strong> and <strong>Final Checking</strong> = M1 (good quality) booked that day.
        Under Secondary Checking, <strong>M2 / M3 / VM4</strong> are the defect quantities booked that day. Under Final
        Checking, <strong>M2 / M3 / M4</strong> are the defect quantities booked that day.
      </p>
      <p>
        <strong>Branding</strong> and <strong>Re-Boarding</strong> = quantity transferred off that floor that day.
        Embroidery leaves Branding for Re-Boarding; Heat Transfer leaves Branding for Final Checking.{" "}
        <strong>Ready For Dispatch</strong> = quantity transferred off Dispatch toward the warehouse.
      </p>
      <p>
        M1, VM4, Branding, Re-Boarding, and Ready For Dispatch are logged from the day this report shipped. Earlier
        days stay zero. M2, M3, and M4 use the defect ledgers that already existed.
      </p>
    </>
  );
}

/**
 * Vendor daily production summary: same month grid as the factory report.
 * @param props Refresh wiring from the report shell
 */
export default function VendorDailyProductionSummaryTab({
  refreshNonce = 0,
  onLoadingChange,
}: VendorDailyProductionSummaryTabProps) {
  const loadReport = useCallback(
    (filters: { year: number; month: number; includeExtraRows: boolean }) =>
      productionService.getVendorDailyProductionSummary(filters),
    []
  );

  return (
    <DailyProductionSummaryTab
      refreshNonce={refreshNonce}
      onLoadingChange={onLoadingChange}
      loadReport={loadReport}
      csvFilePrefix="vendor-daily-production-summary"
      tableCaption="Vendor daily production summary"
      formula={<VendorDailyProductionFormula />}
      formulaAriaLabel="How vendor daily production quantity is calculated"
      downloadAriaLabel="Download vendor daily production summary as CSV"
      loadErrorMessage="Failed to load vendor daily production summary"
    />
  );
}

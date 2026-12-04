"use client";

import VendorDailyProductionSummaryTab from "@/shared/components/production/VendorDailyProductionSummaryTab";
import ReportPageShell from "../components/ReportPageShell";

/**
 * Vendor daily production summary. Title is the Reports permission key.
 */
export default function VendorDailyProductionSummaryPage() {
  return (
    <ReportPageShell title="Vendor daily production summary">
      <VendorDailyProductionSummaryTab />
    </ReportPageShell>
  );
}

"use client";

import YarnPendingSummaryPanel from "@/app/yarn-management/yarn-issue/YarnPendingSummaryPanel";
import ReportPageShell from "../components/ReportPageShell";

/**
 * Yarn Demand report. Same transfer-required numbers as the short-term storage drawer.
 */
export default function YarnDemandReportPage() {
  return (
    <ReportPageShell title="Yarn Demand">
      <YarnPendingSummaryPanel variant="shortTerm" active layout="page" />
    </ReportPageShell>
  );
}

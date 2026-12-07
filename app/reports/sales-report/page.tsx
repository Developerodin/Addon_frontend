"use client";

import ReportPageShell from "../components/ReportPageShell";
import SalesOrderReportTab from "./SalesOrderReportTab";

/**
 * Reports → Sales and Order → sales and order report.
 */
export default function SalesReportPage() {
  return (
    <ReportPageShell title="Sales and order report">
      <SalesOrderReportTab />
    </ReportPageShell>
  );
}

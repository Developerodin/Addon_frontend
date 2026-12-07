import type { Metadata } from "next";
import VendorReportsDashboard from "./VendorReportsDashboard";

export const metadata: Metadata = {
  title: "Vendor Dashboard",
  description: "KPIs, charts, and summaries for the vendor daily production summary and Vendor Report",
};

/**
 * Vendor Dashboard. Summarises the two Reports → Vendor screens.
 */
export default function VendorDashboardPage() {
  return <VendorReportsDashboard />;
}

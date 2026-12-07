import type { Metadata } from "next";
import SalesReportsDashboard from "./SalesReportsDashboard";

export const metadata: Metadata = {
  title: "Sales & Order Dashboard",
  description: "KPIs, charts, and summaries for the sales and order report",
};

/**
 * Sales & Order Dashboard. Summarises Reports → Sales and Order.
 */
export default function SalesDashboardPage() {
  return <SalesReportsDashboard />;
}

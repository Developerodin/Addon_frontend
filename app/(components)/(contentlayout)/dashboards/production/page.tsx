import type { Metadata } from "next";
import ProductionReportsDashboard from "./ProductionReportsDashboard";

export const metadata: Metadata = {
  title: "Production Dashboard",
  description: "KPIs, charts, and summaries for every production report",
};

/**
 * Production Dashboard. Summarises the seven Reports → Production screens.
 */
export default function ProductionDashboardPage() {
  return <ProductionReportsDashboard />;
}

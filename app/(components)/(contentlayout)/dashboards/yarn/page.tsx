import type { Metadata } from "next";
import YarnReportsDashboard from "./YarnReportsDashboard";

export const metadata: Metadata = {
  title: "Yarn Dashboard",
  description: "KPIs, charts, and summaries for yarn demand, live inventory, stock, and analytics",
};

/**
 * Yarn Dashboard. Summarises the five Reports → Yarn screens.
 */
export default function YarnDashboardPage() {
  return <YarnReportsDashboard />;
}

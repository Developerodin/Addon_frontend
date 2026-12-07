import type { Metadata } from "next";
import WarehouseReportsDashboard from "./WarehouseReportsDashboard";

export const metadata: Metadata = {
  title: "Warehouse Dashboard",
  description: "KPIs, charts, and summaries for warehouse stock, inward, fulfilment, and returns",
};

/**
 * Warehouse Dashboard. Summarises the four Reports → Warehouse screens.
 */
export default function WarehouseDashboardPage() {
  return <WarehouseReportsDashboard />;
}

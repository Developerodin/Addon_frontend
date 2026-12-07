"use client";

import OrderTrackerTab from "@/shared/components/production/OrderTrackerTab";
import ReportPageShell from "../components/ReportPageShell";

/**
 * Standalone order tracker: order list plus a floor-qty summary on click.
 */
export default function OrderTrackerPage() {
  return (
    <ReportPageShell title="Order Tracker">
      <OrderTrackerTab />
    </ReportPageShell>
  );
}

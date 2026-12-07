"use client";

import React, { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Seo from "@/shared/layout-components/seo/seo";
import { useNavigation } from "@/shared/contextapi/navigationContext";
import InwardReport from "./components/InwardReport";
import OrderFulfilmentReport from "./components/OrderFulfilmentReport";
import ReturnReport from "./components/ReturnReport";
import WarehouseStockReport from "./components/WarehouseStockReport";

type ReportTab = "warehouse-stock" | "inward" | "order-fulfilment" | "returns";

const REPORT_TABS: Array<{ key: ReportTab; label: string }> = [
  { key: "warehouse-stock", label: "Warehouse stock" },
  { key: "inward", label: "Inward report" },
  { key: "order-fulfilment", label: "Order fulfilment report" },
  { key: "returns", label: "Return report" },
];

/**
 * Reads the warehouse report tab from the URL.
 * @param value - `tab` query value
 */
function resolveReportTab(value: string | null): ReportTab {
  if (value && REPORT_TABS.some((tab) => tab.key === value)) return value as ReportTab;
  return "warehouse-stock";
}

/**
 * Reports → Warehouse. Four live reports, one tab per sidebar link.
 */
function ReportsPageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { hasSubPermission } = useNavigation();
  const activeTab = resolveReportTab(searchParams?.get("tab") ?? null);
  const visibleTabs = REPORT_TABS.filter((tab) => hasSubPermission("/reports", tab.label));
  const activeAllowed = visibleTabs.some((tab) => tab.key === activeTab);

  /**
   * Switches the visible report and keeps the sidebar URL in sync.
   * @param tab - Report tab to open
   */
  const setActiveTab = (tab: ReportTab) => {
    router.replace(`/warehouse-management/reports?tab=${tab}`, { scroll: false });
  };

  return (
    <div className="main-content !p-[10px]">
      <Seo title="Warehouse reports" />
      <div className="bg-white shadow-sm border border-gray-100 overflow-hidden">
        <nav className="flex flex-wrap border-b border-gray-200" aria-label="Warehouse reports">
          {visibleTabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`px-4 py-3 text-[12px] font-bold border-b-2 ${
                activeTab === tab.key
                  ? "border-purple-600 text-purple-700"
                  : "border-transparent text-gray-500 hover:text-gray-800"
              }`}
              aria-current={activeTab === tab.key ? "page" : undefined}
            >
              {tab.label}
            </button>
          ))}
        </nav>
        {!activeAllowed ? (
          <div className="flex flex-col items-center justify-center py-20 text-center" role="status">
            <h2 className="text-sm font-bold text-gray-500">Access restricted</h2>
            <p className="mt-1 text-[12px] text-gray-400">
              You do not have permission for this warehouse report.
            </p>
          </div>
        ) : null}
        {activeAllowed && activeTab === "warehouse-stock" ? <WarehouseStockReport /> : null}
        {activeAllowed && activeTab === "inward" ? <InwardReport /> : null}
        {activeAllowed && activeTab === "order-fulfilment" ? <OrderFulfilmentReport /> : null}
        {activeAllowed && activeTab === "returns" ? <ReturnReport /> : null}
      </div>
    </div>
  );
}

export default function ReportsPage() {
  return (
    <Suspense
      fallback={
        <div className="main-content !p-[10px] text-[12px] text-gray-500" role="status">
          Loading warehouse reports…
        </div>
      }
    >
      <ReportsPageInner />
    </Suspense>
  );
}

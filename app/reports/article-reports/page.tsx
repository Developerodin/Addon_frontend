"use client";

import ReportPageShell from "../components/ReportPageShell";
import ArticlePositionTab from "./components/ArticlePositionTab";

/**
 * Article reports: warehouse stock, QC, production stock, vendor PO pending, and open production orders.
 */
export default function ArticleReportsPage() {
  return (
    <ReportPageShell title="Article reports">
      <ArticlePositionTab />
    </ReportPageShell>
  );
}

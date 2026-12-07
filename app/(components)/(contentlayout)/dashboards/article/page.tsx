import type { Metadata } from "next";
import ArticleReportsDashboard from "./ArticleReportsDashboard";

export const metadata: Metadata = {
  title: "Article Dashboard",
  description: "KPIs, charts, and summaries for the article reports",
};

/**
 * Article Dashboard. Summarises Reports → Article → Article reports.
 */
export default function ArticleDashboardPage() {
  return <ArticleReportsDashboard />;
}

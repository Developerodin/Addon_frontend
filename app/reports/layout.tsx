"use client";
import ContentLayout from "@/app/(components)/(contentlayout)/layout";
import { RequireDashboardOrReportAccess } from "@/shared/components/auth/RequireDashboardOrReportAccess";

/**
 * Sidebar + header chrome for standalone report routes.
 */
export default function ReportsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ContentLayout>
      <RequireDashboardOrReportAccess>{children}</RequireDashboardOrReportAccess>
    </ContentLayout>
  );
}

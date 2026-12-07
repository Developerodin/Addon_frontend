'use client';

import React, { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useNavigation } from '@/shared/contextapi/navigationContext';
import { getFirstAvailableRoute } from '@/shared/utils/routeUtils';

const DASHBOARD_TITLES: Record<string, string> = {
  '/dashboards/catalog': 'Catalog Dashboard',
  '/dashboards/production': 'Production Dashboard',
  '/dashboards/vendor': 'Vendor Dashboard',
  '/dashboards/yarn': 'Yarn Dashboard',
  '/dashboards/warehouse': 'Warehouse Dashboard',
  '/dashboards/sales': 'Sales & Order Dashboard',
  '/dashboards/article': 'Article Dashboard',
};

const REPORT_TITLES: Record<string, string> = {
  '/reports/yarn-demand': 'Yarn Demand',
  '/reports/order-tracker': 'Order Tracker',
  '/reports/production-order-summary': 'Production order summary',
  '/reports/daily-production-summary': 'Daily production summary',
  '/reports/advanced-planning': 'Advanced Planning',
  '/reports/needle-wise-planning': 'Needle Wise Planning',
  '/reports/backlog-report': 'Backlog report',
  '/reports/core-report': 'Core Report',
  '/reports/vendor-daily-production-summary': 'Vendor daily production summary',
  '/reports/invoice-report': 'Invoice Report',
  '/reports/article-reports': 'Article reports',
  '/reports/sales-report': 'Sales report',
};

interface RequireDashboardOrReportAccessProps {
  children: React.ReactNode;
}

/**
 * Blocks a dashboard or report URL when that sidebar permission is off.
 */
export function RequireDashboardOrReportAccess({ children }: RequireDashboardOrReportAccessProps) {
  const pathname = usePathname() || '';
  const router = useRouter();
  const { hasPermission, hasSubPermission, isLoading, permissions } = useNavigation();
  const base = (pathname.split('?')[0] || '/').replace(/\/+$/, '') || '/';

  let allowed = true;
  if (base === '/dashboards' || base === '/dashboards/main' || base === '/dashboard') {
    allowed = hasPermission('/dashboards');
  } else if (base.startsWith('/dashboards/')) {
    const title = DASHBOARD_TITLES[base];
    allowed = title ? hasSubPermission('/dashboards', title) : false;
  } else if (base.startsWith('/reports/')) {
    const title = REPORT_TITLES[base];
    allowed = title ? hasSubPermission('/reports', title) : false;
  }

  useEffect(() => {
    if (!isLoading && !allowed) {
      router.replace(getFirstAvailableRoute(permissions));
    }
  }, [allowed, isLoading, permissions, router]);

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center" role="status" aria-live="polite" aria-label="Checking access">
        <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-indigo-600" />
      </div>
    );
  }

  if (!allowed) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-2 text-center" role="status" aria-live="polite">
        <p className="text-sm font-medium text-gray-600">You do not have access to this page.</p>
        <p className="text-xs text-gray-500">Redirecting…</p>
      </div>
    );
  }

  return <>{children}</>;
}

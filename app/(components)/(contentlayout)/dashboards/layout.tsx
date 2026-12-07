'use client';

import React from 'react';
import { RequireDashboardOrReportAccess } from '@/shared/components/auth/RequireDashboardOrReportAccess';

/**
 * Blocks each dashboard route unless that dashboard checkbox is on.
 */
export default function DashboardsLayout({ children }: { children: React.ReactNode }) {
  return <RequireDashboardOrReportAccess>{children}</RequireDashboardOrReportAccess>;
}

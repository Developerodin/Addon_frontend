'use client';

import { RequireAuth } from '@/shared/components/auth/RequireAuth';
import { RequireHelpSupportAccess } from '@/shared/components/auth/RequireHelpSupportAccess';
import {
  hasAnyDashboardAccess,
  useNavigation,
  type NavigationPermissions,
} from '@/shared/contextapi/navigationContext';
import { authActions } from '@/shared/redux/actions/authActions';
import { getFirstAvailableRoute } from '@/shared/utils/routeUtils';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useDispatch } from 'react-redux';

/**
 * Destination for "Back to main app".
 * Users with a dashboard still land on the main dashboard.
 * Everyone else goes to the first screen they are allowed to open.
 * Returns null when Help & Support is their only screen, so the link cannot loop them back here.
 */
function resolveHelpSupportBackHref(permissions: NavigationPermissions | null): string | null {
  if (!permissions) return null;
  if (hasAnyDashboardAccess(permissions.Dashboard)) {
    return '/dashboards/main';
  }
  const next = getFirstAvailableRoute(permissions);
  if (next.startsWith('/help-and-support') || next.startsWith('/auth/')) {
    return null;
  }
  return next;
}

/**
 * Standalone layout for Help & Support — opens in its own tab without the main app sidebar.
 */
export default function HelpSupportLayout({ children }: { children: React.ReactNode }) {
  const { permissions, isLoading } = useNavigation();
  const backHref = isLoading ? null : resolveHelpSupportBackHref(permissions);
  const dispatch = useDispatch();
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  /**
   * Reloads Help & Support so tickets and chat pick up the latest data.
   */
  const handleRefresh = () => {
    window.location.reload();
  };

  /**
   * Clears the session and sends the user back to the login screen.
   */
  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await dispatch<any>(authActions.logout());
      router.push('/auth/login');
    } catch (error) {
      console.error('Logout failed:', error);
      setLoggingOut(false);
    }
  };

  return (
    <RequireAuth>
      <RequireHelpSupportAccess>
        <div className="min-h-screen bg-gray-50">
          <header className="sticky top-0 z-50 flex items-center justify-between border-b border-gray-200 bg-white px-4 py-3 shadow-sm">
            <div className="flex items-center gap-2">
              <i className="ri-customer-service-2-line text-xl text-purple-600" aria-hidden />
              <span className="font-bold text-gray-900">Addons Help & Support</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleRefresh}
                aria-label="Refresh page"
                title="Refresh"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-500"
              >
                <i className="ri-refresh-line text-lg" aria-hidden />
              </button>
              {backHref ? (
                <Link
                  href={backHref}
                  className="text-xs font-semibold text-purple-600 hover:text-purple-800 hover:underline"
                  aria-label="Back to main app"
                >
                  ← Back to main app
                </Link>
              ) : null}
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                aria-label="Log out"
                className="inline-flex items-center gap-1.5 rounded-md border border-gray-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-gray-700 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <i className="ti ti-logout text-sm" aria-hidden />
                {loggingOut ? 'Logging out...' : 'Logout'}
              </button>
            </div>
          </header>
          <main>{children}</main>
        </div>
      </RequireHelpSupportAccess>
    </RequireAuth>
  );
}

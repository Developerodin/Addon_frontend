import { API_BASE_URL } from "../data/utilities/api";

/** Name/count slice used by pie charts. */
export interface NameCount {
  name: string;
  value: number;
}

/** One day of output, split the same way the daily production summary is. */
export interface DailyOutputPoint {
  date: string;
  floor: number;
  m1: number;
  defect: number;
  total: number;
}

/** One day of floor backlog. */
export interface BacklogPoint {
  date: string;
  total: number;
  upcoming: number;
}

/** Dashboard payload from GET /production/reports/dashboard-summary. */
export interface ProductionReportsDashboard {
  generatedAt: string;
  range: { from: string; to: string; todayKey: string; timezone: string };
  errors: { panel: string; message: string }[];
  orderTracker: {
    total: number;
    open: number;
    openedInRange: number;
    byStatus: NameCount[];
    byPriority: NameCount[];
    byFloor: NameCount[];
  };
  orderSummary: {
    pendingQty: number;
    onMachine: number;
    unplanned: number;
    shortClosed: number;
    closedOnMachine: number;
    onHold: number;
    articleCounts: {
      onMachine: number;
      unplanned: number;
      shortClosed: number;
      closedOnMachine: number;
      onHold: number;
    };
    unplannedTop: { articleNumber: string; orderNumber: string; qty: number }[];
  };
  needle: {
    onMachineQty: number;
    needleCount: number;
    byNeedle: { needle: string; qty: number }[];
  };
  daily: {
    series: DailyOutputPoint[];
    byKind: { floor: number; m1: number; defect: number };
    grandTotal: number;
    todayTotal: number;
    topRows: { label: string; total: number }[];
    warnings: string[];
  };
  backlog: {
    asOfDate: string | null;
    total: number;
    upcomingTotal: number;
    peak: { date: string; total: number } | null;
    series: BacklogPoint[];
    floors: { key: string; label: string; pending: number; upcoming: number }[];
  };
  planning: {
    machines: number;
    byStatus: NameCount[];
    assignments: number;
    withQueue: number;
    withRunning: number;
    queuedLines: number;
    runningLines: number;
    byNeedle: { needle: string; lines: number }[];
  };
  core: {
    warehouseOnHand: number;
    inwardPending: number;
    inTransit: number;
    vendorPending: number;
    vendors: { vendor: string; qty: number }[];
  };
}

export interface DashboardApiResponse {
  success: boolean;
  data: ProductionReportsDashboard;
  error?: { code: string; message: string };
}

/**
 * Loads the slim production-reports dashboard for an inclusive IST date range.
 * @param from YYYY-MM-DD
 * @param to YYYY-MM-DD
 * @param signal Aborts the request when the range changes
 */
export async function getProductionReportsDashboard(
  from: string,
  to: string,
  signal?: AbortSignal,
): Promise<DashboardApiResponse> {
  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
  const params = new URLSearchParams({ from, to });

  try {
    const response = await fetch(
      `${API_BASE_URL}/production/reports/dashboard-summary?${params.toString()}`,
      {
        cache: "no-store",
        signal,
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      },
    );

    const text = await response.text();
    const body = text ? JSON.parse(text) : {};

    if (!response.ok) {
      const message =
        body.message || body.error?.message || `Request failed (${response.status})`;
      return {
        success: false,
        data: {} as ProductionReportsDashboard,
        error: { code: String(response.status), message },
      };
    }

    if (body.success !== undefined && body.data) {
      return body as DashboardApiResponse;
    }

    return { success: true, data: body as ProductionReportsDashboard };
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") throw error;
    const message = error instanceof Error ? error.message : "Network error";
    return {
      success: false,
      data: {} as ProductionReportsDashboard,
      error: { code: "NETWORK_ERROR", message },
    };
  }
}

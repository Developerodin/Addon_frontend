import Cookies from "js-cookie";
import { API_BASE_URL } from "../data/utilities/api";

/** Date window the orders were actually read from. */
export interface SalesPanelWindow {
  from: string;
  to: string;
  requestedFrom: string;
  requestedTo: string;
  shifted: boolean;
}

/** Client type or category rollup. */
export interface SalesCountSlice {
  name: string;
  orders: number;
  qty: number;
}

/** One day of orders. */
export interface SalesDay {
  date: string;
  orders: number;
  qty: number;
}

/** Client ranked by quantity. */
export interface SalesClientRow {
  client: string;
  type: string;
  orders: number;
  qty: number;
}

/** A recent warehouse order. */
export interface SalesOrderRow {
  orderNumber: string;
  client: string;
  type: string;
  qty: number;
  stage: string;
  date: string;
}

/** Dashboard payload from GET /whms/reports/sales-dashboard-summary. */
export interface SalesReportsDashboard {
  generatedAt: string;
  range: { from: string; to: string; todayKey: string; timezone: string };
  appliedRange: SalesPanelWindow;
  errors: { panel: string; message: string }[];
  sales: {
    orders: number;
    qty: number;
    created: number;
    pick: number;
    scan: number;
    bill: number;
    dispatch: number;
    cancelled: number;
    withReturns: number;
    byType: SalesCountSlice[];
    byCategory: SalesCountSlice[];
    daily: SalesDay[];
    clients: SalesClientRow[];
    recent: SalesOrderRow[];
  };
}

interface DashboardApiResponse {
  success: boolean;
  data: SalesReportsDashboard;
  error?: { code?: string; message?: string };
}

/**
 * Reads the session token the rest of WHMS sends.
 */
function readAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  const fromCookie = Cookies.get("accessToken");
  if (fromCookie) return fromCookie;
  return localStorage.getItem("token");
}

/**
 * Loads the slim sales-and-order dashboard for an inclusive date range.
 * @param from YYYY-MM-DD
 * @param to YYYY-MM-DD
 * @param signal Aborts the request when the range changes
 */
export async function getSalesReportsDashboard(
  from: string,
  to: string,
  signal?: AbortSignal,
): Promise<DashboardApiResponse> {
  const token = readAccessToken();
  const params = new URLSearchParams({ from, to });

  try {
    const response = await fetch(
      `${API_BASE_URL}/whms/reports/sales-dashboard-summary?${params.toString()}`,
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
      const message = body.message || body.error?.message || `Request failed (${response.status})`;
      return { success: false, data: {} as SalesReportsDashboard, error: { code: String(response.status), message } };
    }
    if (body.success !== undefined && body.data) return body as DashboardApiResponse;
    return { success: true, data: body as SalesReportsDashboard };
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") throw error;
    const message = error instanceof Error ? error.message : "Network error";
    return { success: false, data: {} as SalesReportsDashboard, error: { code: "NETWORK_ERROR", message } };
  }
}

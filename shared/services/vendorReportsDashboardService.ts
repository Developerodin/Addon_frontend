import Cookies from "js-cookie";
import { API_BASE_URL } from "../data/utilities/api";

/** One day of vendor output, split the same way as the daily summary. */
export interface VendorDailyPoint {
  date: string;
  floor: number;
  m1: number;
  defect: number;
  total: number;
}

/** Name/qty slice for the quality donut. */
export interface VendorQualitySlice {
  name: string;
  value: number;
}

/** One vendor ranked by invoice qty. */
export interface VendorRankRow {
  vendor: string;
  lots: number;
  invoiceQty: number;
  stnQty: number;
  pendingInward: number;
  poValue: number;
}

/** Chart row. Vendor names are already shortened. */
export interface VendorChartRow {
  vendor: string;
  invoiceQty: number;
  stnQty: number;
  pendingInward: number;
}

/** Highest pending-inward invoices. */
export interface VendorPendingRow {
  vendor: string;
  poNumber: string;
  invoiceNo: string;
  invoiceQty: number;
  stnQty: number;
  pendingInward: number;
}

/** Dashboard payload from GET /vendor-management/reports/dashboard-summary. */
export interface VendorReportsDashboard {
  generatedAt: string;
  range: { from: string; to: string; todayKey: string; timezone: string };
  errors: { panel: string; message: string }[];
  daily: {
    series: VendorDailyPoint[];
    byKind: { floor: number; m1: number; defect: number };
    grandTotal: number;
    todayTotal: number;
    dispatchTotal: number;
    rows: { key: string; label: string; total: number }[];
    warnings: string[];
  };
  invoice: {
    lots: number;
    purchaseOrders: number;
    vendors: number;
    poValue: number;
    invoiceQty: number;
    stnQty: number;
    boxes: number;
    m1: number;
    m2: number;
    m3: number;
    vm4: number;
    m4: number;
    shortExc: number;
    pendingInward: number;
    quality: VendorQualitySlice[];
    vendorsTop: VendorRankRow[];
    vendorChart: VendorChartRow[];
    pendingTop: VendorPendingRow[];
  };
}

interface DashboardApiResponse {
  success: boolean;
  data: VendorReportsDashboard;
  error?: { code?: string; message?: string };
}

/**
 * Bearer token used by the rest of vendor-management. Cookie first, then localStorage.
 * @returns Access token or null when the user is logged out
 */
function readAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  const fromCookie = Cookies.get("accessToken");
  if (fromCookie) return fromCookie;
  return localStorage.getItem("token");
}

/**
 * Loads the slim vendor-reports dashboard for an inclusive date range.
 * @param from YYYY-MM-DD
 * @param to YYYY-MM-DD
 * @param signal Aborts the request when the range changes
 */
export async function getVendorReportsDashboard(
  from: string,
  to: string,
  signal?: AbortSignal,
): Promise<DashboardApiResponse> {
  const token = readAccessToken();
  const params = new URLSearchParams({ from, to });

  try {
    const response = await fetch(
      `${API_BASE_URL}/vendor-management/reports/dashboard-summary?${params.toString()}`,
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
      return {
        success: false,
        data: {} as VendorReportsDashboard,
        error: { code: String(response.status), message },
      };
    }

    if (body.success !== undefined && body.data) {
      return body as DashboardApiResponse;
    }

    return { success: true, data: body as VendorReportsDashboard };
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") throw error;
    const message = error instanceof Error ? error.message : "Network error";
    return {
      success: false,
      data: {} as VendorReportsDashboard,
      error: { code: "NETWORK_ERROR", message },
    };
  }
}

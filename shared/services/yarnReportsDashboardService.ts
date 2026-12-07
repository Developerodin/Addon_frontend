import Cookies from "js-cookie";
import { API_BASE_URL } from "../data/utilities/api";

/** Name/value slice for donuts. */
export interface YarnNameValue {
  name: string;
  value: number;
}

/** One yarn still outstanding on the knitting queue. */
export interface YarnDemandRow {
  yarnName: string;
  outstandingKg: number;
  requiredKg: number;
  issuedKg: number;
  shortTermKg: number;
  shortOnSt: boolean;
}

/** Supplier rollup from PO Analytics. */
export interface YarnSupplierRow {
  supplier: string;
  poCount: number;
  orderedKg: number;
  receivedKg: number;
  outstandingKg: number;
}

/** Transaction type from Yarn Analytics. */
export interface YarnTransactionRow {
  transactionType: string;
  kg: number;
  count: number;
}

/** Dashboard payload from GET /yarn-management/yarn-report/dashboard-summary. */
export interface YarnReportsDashboard {
  generatedAt: string;
  range: { from: string; to: string; todayKey: string; timezone: string };
  /** Window PO, movements, and the stock report were actually read from. */
  appliedRange: {
    from: string;
    to: string;
    requestedFrom: string;
    requestedTo: string;
    shifted: boolean;
  };
  errors: { panel: string; message: string }[];
  inventory: {
    skuCount: number;
    longTermKg: number;
    shortTermKg: number;
    unallocatedKg: number;
    blockedKg: number;
    onHandKg: number;
    shortTermCones: number;
    blockedCones: number;
  };
  demand: {
    pendingLines: number;
    yarnCount: number;
    outstandingKg: number;
    requiredKg: number;
    issuedKg: number;
    shortOnSt: number;
    yarns: YarnDemandRow[];
  };
  po: {
    poCount: number;
    orderedKg: number;
    receivedKg: number;
    outstandingKg: number;
    rejectedKg: number;
    qcPending: number;
    byStatus: YarnNameValue[];
    suppliers: YarnSupplierRow[];
    supplierChart: { supplier: string; orderedKg: number; receivedKg: number }[];
    yarns: { yarnName: string; orderedKg: number }[];
  };
  transactions: {
    issuedKg: number;
    byType: YarnTransactionRow[];
  };
  stock: {
    from: string;
    to: string;
    requestedTo: string;
    clamped: boolean;
    openingKg: number;
    closingKg: number;
    purKg: number;
    purRetKg: number;
    issuedKg: number;
    returnedKg: number;
    rowCount: number;
    yarns: { yarnName: string; balanceKg: number; purKg: number; issuedKg: number }[];
  };
}

interface DashboardApiResponse {
  success: boolean;
  data: YarnReportsDashboard;
  error?: { code?: string; message?: string };
}

/**
 * Bearer token used by yarn-management. Cookie first, then localStorage.
 * @returns Access token or null when the user is logged out
 */
function readAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  const fromCookie = Cookies.get("accessToken");
  if (fromCookie) return fromCookie;
  return localStorage.getItem("token");
}

/**
 * Loads the slim yarn-reports dashboard for an inclusive date range.
 * @param from YYYY-MM-DD
 * @param to YYYY-MM-DD
 * @param signal Aborts the request when the range changes
 */
export async function getYarnReportsDashboard(
  from: string,
  to: string,
  signal?: AbortSignal,
): Promise<DashboardApiResponse> {
  const token = readAccessToken();
  const params = new URLSearchParams({ from, to });

  try {
    const response = await fetch(
      `${API_BASE_URL}/yarn-management/yarn-report/dashboard-summary?${params.toString()}`,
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
        data: {} as YarnReportsDashboard,
        error: { code: String(response.status), message },
      };
    }

    if (body.success !== undefined && body.data) {
      return body as DashboardApiResponse;
    }

    return { success: true, data: body as YarnReportsDashboard };
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") throw error;
    const message = error instanceof Error ? error.message : "Network error";
    return {
      success: false,
      data: {} as YarnReportsDashboard,
      error: { code: "NETWORK_ERROR", message },
    };
  }
}

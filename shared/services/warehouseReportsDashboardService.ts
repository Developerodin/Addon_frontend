import Cookies from "js-cookie";
import { API_BASE_URL } from "../data/utilities/api";

/** Date window a period panel was actually read from. */
export interface WarehousePanelWindow {
  from: string;
  to: string;
  requestedFrom: string;
  requestedTo: string;
  shifted: boolean;
}

/** Largest stock styles. */
export interface WarehouseStyleRow {
  style: string;
  product: string;
  factory: string;
  brand: string;
  total: number;
  blocked: number;
  available: number;
}

/** Inward source or status rollup. */
export interface WarehouseInwardSlice {
  name: string;
  lines: number;
  factoryQty: number;
  receivedQty: number;
  gap?: number;
}

/** One IST day of inward receipts. */
export interface WarehouseInwardDay {
  date: string;
  receivedQty: number;
  factoryQty: number;
}

/** Fulfilment stage or client type. */
export interface WarehouseCountSlice {
  name: string;
  orders: number;
  qty: number;
}

/** Client ranked by ordered qty. */
export interface WarehouseClientRow {
  client: string;
  type: string;
  orders: number;
  qty: number;
}

/** Return reason rollup. */
export interface WarehouseReturnReason {
  name: string;
  count: number;
  invoiceQty: number;
}

/** One recent return. */
export interface WarehouseReturnRow {
  returnNumber: string;
  type: string;
  status: string;
  reason: string;
  client: string;
  invoiceQty: number;
  scannedQty: number;
}

/** Dashboard payload from GET /whms/reports/dashboard-summary. */
export interface WarehouseReportsDashboard {
  generatedAt: string;
  range: { from: string; to: string; todayKey: string; timezone: string };
  windows: {
    inward: WarehousePanelWindow;
    fulfilment: WarehousePanelWindow;
    returns: WarehousePanelWindow;
  };
  errors: { panel: string; message: string }[];
  stock: {
    styles: number;
    total: number;
    blocked: number;
    available: number;
    damaged: number;
    withAvailable: number;
    withBlocked: number;
    zero: number;
    top: WarehouseStyleRow[];
  };
  inward: {
    lines: number;
    factoryQty: number;
    receivedQty: number;
    gap: number;
    bySource: WarehouseInwardSlice[];
    byStatus: WarehouseInwardSlice[];
    daily: WarehouseInwardDay[];
  };
  fulfilment: {
    orders: number;
    qty: number;
    fulfilled: number;
    pending: number;
    cancelled: number;
    fulfilledQty: number;
    pendingQty: number;
    byStatus: WarehouseCountSlice[];
    byType: WarehouseCountSlice[];
    clients: WarehouseClientRow[];
  };
  returns: {
    count: number;
    rto: number;
    rtv: number;
    invoiceQty: number;
    scannedQty: number;
    verifiedQty: number;
    byReason: WarehouseReturnReason[];
    byStatus: { name: string; count: number }[];
    recent: WarehouseReturnRow[];
  };
}

interface DashboardApiResponse {
  success: boolean;
  data: WarehouseReportsDashboard;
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
 * Loads the slim warehouse-reports dashboard for an inclusive date range.
 * @param from YYYY-MM-DD
 * @param to YYYY-MM-DD
 * @param signal Aborts the request when the range changes
 */
export async function getWarehouseReportsDashboard(
  from: string,
  to: string,
  signal?: AbortSignal,
): Promise<DashboardApiResponse> {
  const token = readAccessToken();
  const params = new URLSearchParams({ from, to });

  try {
    const response = await fetch(
      `${API_BASE_URL}/whms/reports/dashboard-summary?${params.toString()}`,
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
        data: {} as WarehouseReportsDashboard,
        error: { code: String(response.status), message },
      };
    }

    if (body.success !== undefined && body.data) {
      return body as DashboardApiResponse;
    }

    return { success: true, data: body as WarehouseReportsDashboard };
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") throw error;
    const message = error instanceof Error ? error.message : "Network error";
    return {
      success: false,
      data: {} as WarehouseReportsDashboard,
      error: { code: "NETWORK_ERROR", message },
    };
  }
}

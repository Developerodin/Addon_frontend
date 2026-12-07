import Cookies from "js-cookie";
import { API_BASE_URL } from "../data/utilities/api";

/** One of the eight largest pipelines. */
export interface ArticleTopRow {
  factoryCode: string;
  design: string;
  brand: string;
  warehouseStock: number;
  qcPending: number;
  productionStock: number;
  inTransit: number;
  vendorPending: number;
  pipeline: number;
}

/** Vendor with open purchase-order quantity. */
export interface ArticleVendorRow {
  name: string;
  qty: number;
}

/** Remaining pairs on one floor. Group is qc or production. */
export interface ArticleFloorRow {
  floor: string;
  label: string;
  group: string;
  qty: number;
}

/** One factory code, with each floor shown once. */
export interface ArticleSelected {
  factoryCode: string;
  design: string;
  brand: string;
  warehouseStock: number;
  qcPending: number;
  productionStock: number;
  inTransit: number;
  vendorPending: number;
  orderCount: number;
  orderPlannedQty: number;
  pipeline: number;
  floors: ArticleFloorRow[];
  quality: ArticleQuality | null;
}

/** M2, M3, and M4 on the floors that store them. */
export interface ArticleQualityFloor {
  floor: string;
  label: string;
  m1: number | null;
  m2: number | null;
  m3: number | null;
  m4: number | null;
}

/** Quality totals for one factory code. Same numbers as the M2, M3, and M4 lists. */
export interface ArticleQuality {
  articles: number;
  floors: ArticleQualityFloor[];
  m2OnHand: number;
  m3OnHand: number;
  m3Outward: number;
  m3Available: number;
  m4OnHand: number;
  m4Outward: number;
  m4Available: number;
}

/** Dashboard payload from GET /production/reports/article-dashboard-summary. */
export interface ArticleReportsDashboard {
  generatedAt: string;
  articles: number;
  totals: {
    warehouseStock: number;
    qcPending: number;
    productionStock: number;
    inTransit: number;
    vendorPendingTotal: number;
    orderCount: number;
    orderPlannedQty: number;
    pipeline: number;
  };
  factoryCode: string;
  floors: ArticleFloorRow[];
  top: ArticleTopRow[];
  vendors: ArticleVendorRow[];
  selected: ArticleSelected | null;
}

interface DashboardApiResponse {
  success: boolean;
  data: ArticleReportsDashboard;
  error?: { code?: string; message?: string };
}

/**
 * Reads the session token the rest of the app sends.
 */
function readAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  const fromCookie = Cookies.get("accessToken");
  if (fromCookie) return fromCookie;
  return localStorage.getItem("token");
}

/**
 * Loads the live article-reports dashboard. Pass a factory code to attach that article.
 * The source report has no date range.
 * @param factoryCode Factory code to open, or empty for the catalog snapshot
 * @param signal Aborts the request when the page unmounts
 */
export async function getArticleReportsDashboard(
  factoryCode = "",
  signal?: AbortSignal
): Promise<DashboardApiResponse> {
  const token = readAccessToken();
  const params = new URLSearchParams();
  if (factoryCode.trim()) params.set("factoryCode", factoryCode.trim());
  const query = params.toString();
  try {
    const response = await fetch(`${API_BASE_URL}/production/reports/article-dashboard-summary${query ? `?${query}` : ""}`, {
      cache: "no-store",
      signal,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });
    const text = await response.text();
    const body = text ? JSON.parse(text) : {};
    if (!response.ok) {
      const message = body.message || body.error?.message || `Request failed (${response.status})`;
      return { success: false, data: {} as ArticleReportsDashboard, error: { code: String(response.status), message } };
    }
    if (body.success !== undefined && body.data) return body as DashboardApiResponse;
    return { success: true, data: body as ArticleReportsDashboard };
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") throw error;
    const message = error instanceof Error ? error.message : "Network error";
    return { success: false, data: {} as ArticleReportsDashboard, error: { code: "NETWORK_ERROR", message } };
  }
}

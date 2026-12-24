"use client";
import React, { useState, useEffect, useCallback, useRef } from "react";
import { useSelector } from "react-redux";
import Seo from "@/shared/layout-components/seo/seo";
import { toast } from "react-hot-toast";
import HelpIcon from "@/shared/components/HelpIcon";
import TransferModal from "@/shared/components/production/TransferModal";
import { productionService, ProductionOrder, FloorOrderFilters, type Article } from "@/shared/services/productionService";
import { getNextFloor, FloorType, getArticleMongoId, resolveNextFloorFromProcesses, type LinkingType } from "@/shared/utils/productionUtils";
import { API_BASE_URL } from "@/shared/data/utilities/api";
import { fetchWeightLatest } from "@/shared/data/utilities/weightApi";
import NumericInput from "@/shared/utils/numericInput";
import { getHalfStepQuantityError, HALF_STEP_QTY_ERROR } from "@/shared/utils/halfStepQuantity";
import MachineViewTab from "./components/MachineViewTab";
import ArticleViewTab from "./components/ArticleViewTab";
import MachineArticlePlanningTab from "./components/MachineArticlePlanningTab";
import MachineArticleKnittingReportTab from "./components/MachineArticleKnittingReportTab";
import {
  checkKnittingQuantityBuffer,
} from "./utils/knittingQuantityValidation";
import {
  OrderStatus,
  getMachineOrderAssignment,
  updateAssignmentItemStatus,
  updateAssignmentItemYarnIssueStatus,
  type MachineOrderAssignment,
  type OrderStatusType,
  type ProductionOrderItem,
} from "@/shared/services/machineOrderAssignmentService";
import { containersMasterService, hasActiveItems } from "@/shared/services/containersMasterService";
import {
  submitFloorTransferAndStage,
  toastTransferAndStageError,
} from "@/shared/utils/floorTransferAndStage.util";
import type { TransferAndStageArticleUpdate } from "@/shared/services/productionService";
import { machinesService } from "@/shared/services/machinesService";
import { QZTrayLoader, QZTrayStatus, QZTrayUntrustedWarning, QZTrayRequestBlocked } from "@/shared/components/qzTray";
import { printContainerLabels, isQZLoaded, type PrinterInfo } from "@/shared/utils/qzTray";
import { openKnittingContainerLabelBrowserPrint } from "./utils/knittingContainerLabelBrowserPrint";
import { encodeProductionArticleQr } from "@/shared/utils/productionArticleQr";
import { canEditKnittingYarnStatus } from "@/shared/utils/userUtils";
import {
  resolveProductionArticleQrScan,
  type ArticleQrScanFeedback,
} from "@/shared/utils/productionArticleQrScanFlow";
import ArticleQrScanDrawer from "@/shared/components/production/ArticleQrScanDrawer";
type KnittingTab =
  | "orders"
  | "machine-view"
  | "article-view"
  | "planning"
  | "report-data";

/** 50×70mm ZPL preset — aligned with Containers Master default for thermal QR labels */
const KNITTING_CONTAINER_LABEL_QZ_SETTINGS = {
  paperWidth: 398,
  paperHeight: 558,
  orientation: "vertical" as const,
  labelsPerPage: 1,
  columnsPerRow: 1,
  firstLabelTopMargin: 0,
  showCutLines: false,
  qrCodeSize: 12,
  detailsFontSize: 35,
};

/** One ZPL job: QR = order+article ids, text = article number. */
function sendKnittingContainerLabelPrintJob(qrPayload: string, articleNumber: string) {
  return printContainerLabels(
    [{ barcode: qrPayload, containerName: articleNumber?.trim() || qrPayload }],
    { customSettings: KNITTING_CONTAINER_LABEL_QZ_SETTINGS }
  );
}

/** Build QR payload for knitting article label from order + article line. */
function buildKnittingArticleLabelQr(order: ProductionOrder, articleId: string): string | null {
  const article = order.articles.find((a) => a._id === articleId || a.id === articleId);
  const orderId = String(order._id ?? order.id ?? "").trim();
  const mongoArticleId = String(article?._id ?? article?.id ?? articleId).trim();
  if (!orderId || !mongoArticleId) return null;
  return encodeProductionArticleQr(orderId, mongoArticleId);
}

const ORDER_STATUS_OPTIONS: OrderStatusType[] = [
  OrderStatus.PENDING,
  OrderStatus.IN_PROGRESS,
  OrderStatus.COMPLETED,
  OrderStatus.ON_HOLD,
  OrderStatus.SHORT_CLOSE,
  OrderStatus.CANCELLED,
];

/** Only first-priority item can be In Progress / Completed; others get Pending, On Hold, Cancelled only. */
function getStatusOptionsForItem(idx: number, currentStatus?: OrderStatusType): OrderStatusType[] {
  if (idx === 0) return ORDER_STATUS_OPTIONS;
  const restricted: OrderStatusType[] = [OrderStatus.PENDING, OrderStatus.ON_HOLD, OrderStatus.SHORT_CLOSE, OrderStatus.CANCELLED];
  const current = currentStatus ?? OrderStatus.PENDING;
  if (current === OrderStatus.IN_PROGRESS || current === OrderStatus.COMPLETED) {
    return [current, ...restricted.filter((s) => s !== current)];
  }
  return restricted;
}

/** Machine code/name for labels (aligned with MachineViewTab). */
function machineLabelFromAssignment(a: MachineOrderAssignment): string {
  const m = a.machine;
  if (typeof m === "object" && m) {
    return (
      (m as { machineCode?: string; name?: string; id?: string }).machineCode ??
      (m as { name?: string }).name ??
      (m as { id?: string }).id ??
      "-"
    );
  }
  return typeof m === "string" ? m : "-";
}

/** Cutoff qty for the active needle from machine `needleSizeConfig` (catalog machines). */
function cutoffQuantityForActiveNeedle(machine: unknown, activeNeedle: string): number | null {
  const needle = activeNeedle.trim();
  if (!needle) return null;
  if (typeof machine !== "object" || !machine) return null;
  const cfg = (machine as { needleSizeConfig?: { needleSize?: string; cutoffQuantity?: number }[] }).needleSizeConfig;
  if (!Array.isArray(cfg) || cfg.length === 0) return null;
  const n = needle.toLowerCase();
  const row = cfg.find((c) => String(c?.needleSize ?? "").trim().toLowerCase() === n);
  const q = row?.cutoffQuantity;
  return typeof q === "number" && !Number.isNaN(q) ? q : null;
}

function machineIdFromAssignmentMachine(m: MachineOrderAssignment["machine"]): string | null {
  if (typeof m === "string" && m.trim()) return m.trim();
  if (typeof m === "object" && m) {
    const o = m as { id?: string; _id?: string };
    return o.id ?? o._id ?? null;
  }
  return null;
}

type KnitDoneEntry = { articleNumber: string; quantity: number };

type M4ConfirmEntry = {
  articleId: string;
  articleNumber: string;
  m4Increment: number;
  currentM4: number;
  newTotalM4: number;
};

/**
 * Shows knit-done quantity entered in the update form so supervisors can verify at each step.
 */
function KnitDoneQuantityReminder({ entries }: { entries: KnitDoneEntry[] }) {
  if (entries.length === 0) return null;

  return (
    <div
      className="rounded border border-red-300 bg-red-50 px-3 py-2"
      role="status"
      aria-label="Knit done quantity entered"
    >
      <p className="text-[10px] font-bold text-red-700 uppercase tracking-wide mb-1">Knit done entered</p>
      {entries.map(({ articleNumber, quantity }) => (
        <p key={articleNumber} className="text-[14px] font-bold text-red-600 leading-snug">
          {entries.length > 1 ? `${articleNumber}: ` : ""}
          {quantity.toLocaleString()}
        </p>
      ))}
    </div>
  );
}

const KnittingFloorSupervisorPage = () => {
  const user = useSelector((state: any) => state.auth?.user);
  const isUserRole = user?.role === "user" || user?.role === "accounts";
  const canChangeKnittingYarnStatus = canEditKnittingYarnStatus(user);
  /** On Hold / Short Close status actions in update modal — admin and super_admin only */
  const canSetOnHold =
    user?.role === "admin" || user?.role === "super_admin";
  const canShortClose = canSetOnHold;
  const [activeTab, setActiveTab] = useState<KnittingTab>("machine-view");
  const [orders, setOrders] = useState<ProductionOrder[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  /** Progress submit only — must not blank the Orders table or block other tabs. */
  const [submittingProgress, setSubmittingProgress] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedOrders, setSelectedOrders] = useState<string[]>([]);
  const [selectAll, setSelectAll] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showTransferModal, setShowTransferModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<ProductionOrder | null>(null);
  const [selectedArticle, setSelectedArticle] = useState<any>(null);
  const [updateData, setUpdateData] = useState<{[key: string]: {completedQuantity: number, remarks: string, m4Quantity: number}}>({});
  /** Snapshot when update modal opened – used to detect changes and disable Update Order until dirty. */
  const [initialUpdateData, setInitialUpdateData] = useState<{[key: string]: {completedQuantity: number, remarks: string, m4Quantity: number}}>({});
  const [activeUpdateTabIndex, setActiveUpdateTabIndex] = useState(0);
  /** Weight modal: shown when user clicks Update Order; capture weight then call update API. */
  const [showWeightModal, setShowWeightModal] = useState(false);
  const [weightInput, setWeightInput] = useState<string>('');
  const [fetchingWeight, setFetchingWeight] = useState(false);
  /** After weight, show container modal: barcode, article, next floor; then PATCH container and call handleUpdateSubmit. */
  const [showContainerModal, setShowContainerModal] = useState(false);
  const [containerBarcode, setContainerBarcode] = useState('');
  const [containerArticleId, setContainerArticleId] = useState('');
  const [containerQuantity, setContainerQuantity] = useState<number>(0);
  const [containerNextFloor, setContainerNextFloor] = useState('');
  const [pendingWeightForContainer, setPendingWeightForContainer] = useState<number | undefined>(undefined);
  const [containerSubmitting, setContainerSubmitting] = useState(false);
  const [containerLabelPrinting, setContainerLabelPrinting] = useState(false);
  const [showArticleQrScanDrawer, setShowArticleQrScanDrawer] = useState(false);
  const [articleQrScanLoading, setArticleQrScanLoading] = useState(false);
  const [articleQrScanFeedback, setArticleQrScanFeedback] = useState<ArticleQrScanFeedback | null>(null);
  const [highlightedArticleRowKey, setHighlightedArticleRowKey] = useState<string | null>(null);
  const [focusArticleRowKey, setFocusArticleRowKey] = useState<string | null>(null);
  const [qrPinnedArticleOrders, setQrPinnedArticleOrders] = useState<ProductionOrder[] | null>(null);
  const [qzStatus, setQzStatus] = useState<{
    scriptLoaded: boolean;
    connected: boolean;
    printer: PrinterInfo | null;
    printers: PrinterInfo[];
  }>({
    scriptLoaded: false,
    connected: false,
    printer: null,
    printers: [],
  });
  /** After barcode enter/scan: idle | loading | not-found | already-filled | ok. Only allow update when ok. */
  const [containerCheckStatus, setContainerCheckStatus] = useState<'idle' | 'loading' | 'not-found' | 'already-filled' | 'ok'>('idle');
  const [containerFetched, setContainerFetched] = useState<{ activeItems?: Array<{ article: string | { articleNumber?: string }; quantity: number }>; activeFloor?: string } | null>(null);
  /** Complete confirmation: show article summary and "Do you really want to complete?" before marking status Completed. */
  const [showCompleteConfirmModal, setShowCompleteConfirmModal] = useState(false);
  const [completeConfirmData, setCompleteConfirmData] = useState<{
    articleNumber: string;
    orderNumber: string;
    transferredWeight: number | null;
    m4Qty: number;
    transferQty: number;
    remainingQty: number;
    receivedQty: number;
    itemId: string;
  } | null>(null);
  const [completingStatus, setCompletingStatus] = useState(false);
  const [showShortCloseConfirmModal, setShowShortCloseConfirmModal] = useState(false);
  const [shortCloseConfirmData, setShortCloseConfirmData] = useState<{
    articleNumber: string;
    orderNumber: string;
    transferQty: number;
    remainingQty: number;
    receivedQty: number;
    itemId: string;
  } | null>(null);
  const [shortClosingStatus, setShortClosingStatus] = useState(false);
  /** M4-only submit: confirm entered defect qty before saving (skips weight/container). */
  const [showM4ConfirmModal, setShowM4ConfirmModal] = useState(false);
  const [m4ConfirmSubmitting, setM4ConfirmSubmitting] = useState(false);
  const [machineViewRefreshTrigger, setMachineViewRefreshTrigger] = useState(0);
  const [activeViewTabIndex, setActiveViewTabIndex] = useState(0);
  const [showLogsSection, setShowLogsSection] = useState(false);
  const [selectedLogArticleId, setSelectedLogArticleId] = useState<string>('');
  const [articleLogs, setArticleLogs] = useState<any[]>([]);
  const [logsLoading, setLogsLoading] = useState(false);
  const [filters, setFilters] = useState({
    status: '',
    priority: '',
    linkingType: '',
    floor: ''
  });
  const [totalPages, setTotalPages] = useState(1);
  const [totalResults, setTotalResults] = useState(0);
  /** Wider order fetch for Article view so rows are not tied to the Orders-tab page size. */
  const [articleViewOrders, setArticleViewOrders] = useState<ProductionOrder[]>([]);
  const [articleViewLoading, setArticleViewLoading] = useState(false);
  /** When true, list every knitting line with received > 0; when false, only remaining > 0. */
  const [showAllKnittingArticles, setShowAllKnittingArticles] = useState(false);
  /** When set (e.g. 1), only articles before this index are editable in update modal (machine-edit: first row editable, rest read-only). */
  const [updateModalReadOnlyFromIndex, setUpdateModalReadOnlyFromIndex] = useState<number | undefined>(undefined);
  /** When update modal opened from machine view: assignment + items so we can call status/yarn APIs. */
  const [updateModalAssignment, setUpdateModalAssignment] = useState<MachineOrderAssignment | null>(null);
  /** Cutoff for active needle (machine config); null = unknown / not configured. */
  const [updateModalNeedleCutoff, setUpdateModalNeedleCutoff] = useState<number | null>(null);
  const [updateModalAssignmentItems, setUpdateModalAssignmentItems] = useState<ProductionOrderItem[] | null>(null);
  const [updatingStatusItemId, setUpdatingStatusItemId] = useState<string | null>(null);
  const [updatingYarnItemId, setUpdatingYarnItemId] = useState<string | null>(null);

  const KNITTING_ARTICLE_VIEW_ORDER_LIMIT = 2000;
  const articleViewAbortRef = useRef<AbortController | null>(null);

  // Load knitting floor orders from API
  const loadOrders = async () => {
    setIsLoading(true);
    try {
      const apiFilters: FloorOrderFilters = {
        page: currentPage,
        limit: itemsPerPage,
        ...(filters.status && { status: filters.status }),
        ...(filters.priority && { priority: filters.priority }),
        ...(searchQuery && { search: searchQuery })
      };

      const response = await productionService.getFloorOrders('Knitting', apiFilters);
      
      if (response.success) {
        console.log('Knitting orders loaded:', response.data.results);
        setOrders(response.data.results);
        setTotalPages(response.data.totalPages);
        setTotalResults(response.data.totalResults);
      } else {
        console.error('Failed to load knitting orders:', response.error);
        toast.error('Failed to load knitting orders');
      }
    } catch (error: any) {
      console.error('Error loading knitting orders:', error);
      toast.error(error.message || 'Failed to load knitting orders');
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Loads a large page of orders for Article view so article rows paginate by article, not by order count.
   */
  const loadArticleViewOrders = useCallback(async () => {
    articleViewAbortRef.current?.abort();
    const ac = new AbortController();
    articleViewAbortRef.current = ac;
    setArticleViewLoading(true);
    try {
      const apiFilters: FloorOrderFilters = {
        page: 1,
        limit: KNITTING_ARTICLE_VIEW_ORDER_LIMIT,
        articleView: true,
        ...(filters.status && { status: filters.status }),
        ...(filters.priority && { priority: filters.priority }),
        ...(searchQuery && { search: searchQuery }),
      };
      const response = await productionService.getFloorOrders("Knitting", apiFilters, {
        signal: ac.signal,
      });
      if (ac.signal.aborted) return;
      if (response.success) {
        setArticleViewOrders(response.data.results);
      } else {
        console.error("Failed to load knitting articles:", response.error);
        toast.error(
          typeof response.error === "object" && response.error && "message" in response.error
            ? String((response.error as { message?: string }).message)
            : "Failed to load article view"
        );
      }
    } catch (error: unknown) {
      if (error instanceof Error && error.name === "AbortError") return;
      const msg = error instanceof Error ? error.message : "Failed to load article view";
      console.error("Error loading article view orders:", error);
      toast.error(msg);
    } finally {
      if (!ac.signal.aborted) setArticleViewLoading(false);
    }
  }, [filters.status, filters.priority, searchQuery]);

  // When user role is "user", don't allow Orders tab – switch to machine-view if on orders
  useEffect(() => {
    if (isUserRole && activeTab === "orders") {
      setActiveTab("machine-view");
    }
  }, [isUserRole, activeTab]);

  // Debounced search effect (Orders tab only — article view uses its own wide fetch)
  useEffect(() => {
    if (activeTab === "article-view") return;
    const timeoutId = setTimeout(() => {
      loadOrders();
    }, 500); // 500ms delay

    return () => clearTimeout(timeoutId);
  }, [currentPage, itemsPerPage, filters, searchQuery, activeTab]);

  // Article view: separate wide fetch (not limited by Orders tab page size)
  useEffect(() => {
    if (activeTab !== "article-view") return;
    const timeoutId = setTimeout(() => {
      void loadArticleViewOrders();
    }, 500);
    return () => {
      clearTimeout(timeoutId);
      articleViewAbortRef.current?.abort();
    };
  }, [activeTab, loadArticleViewOrders]);

  // When user enters/scans barcode in container modal, fetch container and check if free or same-floor (multi-article allowed)
  useEffect(() => {
    if (!showContainerModal) {
      setContainerCheckStatus('idle');
      setContainerFetched(null);
      return;
    }
    const barcode = containerBarcode.trim();
    if (!barcode) {
      setContainerCheckStatus('idle');
      setContainerFetched(null);
      return;
    }
    const nextFloor = containerNextFloor?.trim().toLowerCase();
    let cancelled = false;
    const t = setTimeout(() => {
      setContainerCheckStatus('loading');
      setContainerFetched(null);
      containersMasterService
        .getByBarcode(barcode)
        .then((container) => {
          if (cancelled) return;
          if (hasActiveItems(container)) {
            const activeFloorNorm = (container.activeFloor ?? '').trim().toLowerCase();
            // Same destination floor → allow adding another article (multi-article per container)
            if (nextFloor && activeFloorNorm && activeFloorNorm === nextFloor) {
              setContainerCheckStatus('ok');
              setContainerFetched({ activeItems: container.activeItems, activeFloor: container.activeFloor });
            } else {
              setContainerCheckStatus('already-filled');
              setContainerFetched({ activeItems: container.activeItems, activeFloor: container.activeFloor });
            }
          } else {
            setContainerCheckStatus('ok');
            setContainerFetched(null);
          }
        })
        .catch((err) => {
          if (cancelled) return;
          const msg = err instanceof Error ? err.message : String(err);
          setContainerCheckStatus(msg.includes('404') ? 'not-found' : 'idle');
          setContainerFetched(null);
          if (!msg.includes('404')) toast.error(msg);
        });
    }, 500);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [showContainerModal, containerBarcode, containerNextFloor]);

  // When article changes in container modal, pre-fill quantity and next floor from article processes
  useEffect(() => {
    if (!showContainerModal || !containerArticleId || !selectedOrder) return;
    setContainerQuantity(updateData[containerArticleId]?.completedQuantity ?? 0);
    const article = selectedOrder.articles.find((a) => a._id === containerArticleId || a.id === containerArticleId);
    const linkingType = /auto/i.test(String(article?.linkingType ?? ""))
      ? ("Auto Linking" as const)
      : /rosso/i.test(String(article?.linkingType ?? ""))
        ? ("Rosso Linking" as const)
        : ("Hand Linking" as const);
    const mongoId = getArticleMongoId(containerArticleId, selectedOrder.articles);
    if (!mongoId) return;
    let cancelled = false;
    productionService.getArticleProcesses(mongoId).then((res) => {
      if (cancelled) return;
      if (res.success && res.data?.processes) {
        const next = resolveNextFloorFromProcesses(res.data.processes, "Knitting", "Linking", linkingType);
        setContainerNextFloor(next);
      }
    }).catch(() => {});
    return () => { cancelled = true; };
  // eslint-disable-next-line react-hooks/exhaustive-deps -- only sync when article selection changes
  }, [showContainerModal, containerArticleId, selectedOrder?.articles]);

  // Filter orders and articles based on received quantity
  const filterOrdersByReceivedQuantity = (orders: ProductionOrder[]): ProductionOrder[] => {
    return orders.map(order => {
      // Filter articles that have received quantity > 0
      const filteredArticles = order.articles.filter(article => {
        const receivedQuantity = article.floorQuantities?.knitting?.received || 0;
        return receivedQuantity > 0;
      });
      
      return {
        ...order,
        articles: filteredArticles
      };
    }).filter(order => {
      // Only show orders that have at least one article with received quantity > 0
      return order.articles.length > 0;
    });
  };

  // Apply filtering to orders (Orders tab + shared shaping)
  const paginatedOrders = filterOrdersByReceivedQuantity(orders);
  const articleTabOrdersBase = filterOrdersByReceivedQuantity(articleViewOrders);
  const articleTabOrders = qrPinnedArticleOrders ?? articleTabOrdersBase;

  const handleSelectAll = () => {
    if (selectAll) {
      setSelectedOrders([]);
    } else {
      setSelectedOrders(paginatedOrders.map(order => order.id));
    }
    setSelectAll(!selectAll);
  };

  const handleOrderSelect = (orderId: string) => {
    if (selectedOrders.includes(orderId)) {
      setSelectedOrders(selectedOrders.filter(id => id !== orderId));
    } else {
      setSelectedOrders([...selectedOrders, orderId]);
    }
  };

  const handleViewOrder = (order: ProductionOrder) => {
    console.log('Opening view modal for order:', order);
    console.log('Order articles:', order.articles.map(article => ({
      id: article.id,
      _id: article._id,
      articleNumber: article.articleNumber
    })));
    setSelectedOrder(order);
    setActiveViewTabIndex(0);
    setShowViewModal(true);
  };

  const handleUpdateOrder = (order: ProductionOrder) => {
    setSelectedOrder(order);
    setActiveUpdateTabIndex(0);
    setUpdateModalAssignment(null);
    setUpdateModalNeedleCutoff(null);
    setUpdateModalAssignmentItems(null);
    // Initialize update data with current values; M4 input starts empty (user enters increment)
    const initialData: {[key: string]: {completedQuantity: number, remarks: string, m4Quantity: number}} = {};
    order.articles.forEach(article => {
      const articleId = article.id || article._id;
      if (articleId) {
        initialData[articleId] = {
          completedQuantity: 0,
          remarks: article.remarks || '',
          m4Quantity: 0  // input empty; we send previous + this value to backend
        };
      }
    });
    setUpdateData(initialData);
    setInitialUpdateData(JSON.parse(JSON.stringify(initialData)));
    setShowUpdateModal(true);
  };

  const closeViewModal = () => {
    setShowViewModal(false);
    setSelectedOrder(null);
    setShowLogsSection(false);
    setSelectedLogArticleId('');
    setArticleLogs([]);
  };

  const closeUpdateModal = () => {
    setShowUpdateModal(false);
    setSelectedOrder(null);
    setUpdateData({});
    setInitialUpdateData({});
    setUpdateModalReadOnlyFromIndex(undefined);
    setUpdateModalAssignment(null);
    setUpdateModalNeedleCutoff(null);
    setUpdateModalAssignmentItems(null);
    setUpdatingStatusItemId(null);
    setUpdatingYarnItemId(null);
    setShowWeightModal(false);
    setWeightInput('');
    setShowContainerModal(false);
    setContainerBarcode('');
    setContainerQuantity(0);
    setContainerArticleId('');
    setContainerNextFloor('');
    setPendingWeightForContainer(undefined);
    setContainerCheckStatus('idle');
    setContainerFetched(null);
    setShowM4ConfirmModal(false);
    setM4ConfirmSubmitting(false);
  };

  /** Open the same data-entry (update) modal from machine view: only priority orders, first editable, rest read-only. */
  const handleOpenUpdateModalFromMachine = async (assignment: MachineOrderAssignment): Promise<void> => {
    let assignmentForModal = assignment;
    if (!assignment.id.startsWith("placeholder-")) {
      try {
        assignmentForModal = await getMachineOrderAssignment(assignment.id);
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Failed to fetch machine assignment";
        toast.error(msg);
        throw new Error(msg);
      }
    }
    const items = (assignmentForModal.productionOrderItems ?? [])
      .filter(
        (i) =>
          i.priority != null &&
          i.status !== OrderStatus.ON_HOLD &&
          i.status !== OrderStatus.SHORT_CLOSE
      )
      .sort((a, b) => (a.priority ?? 999) - (b.priority ?? 999))
      .slice(0, 2);
    if (items.length === 0) {
      const msg = "No priority orders for this machine";
      toast.error(msg);
      throw new Error(msg);
    }
    const orderIds = [...new Set(items.map((i) => {
      const po = i.productionOrder;
      if (typeof po === "string") return po;
      if (po && typeof po === "object") return (po as { id?: string; _id?: string }).id ?? (po as { _id?: string })._id ?? "";
      return "";
    }))].filter(Boolean);
    if (orderIds.length === 0) {
      const msg = "No valid order IDs found for this machine";
      toast.error(msg);
      throw new Error(msg);
    }
    const orderSettled = await Promise.allSettled(
      orderIds.map(async (oid) => {
        const res = await productionService.getOrder(oid);
        if (res.success && res.data) return res.data;
        throw new Error(res.message || `Failed to fetch order ${oid}`);
      })
    );
    const orderFailures = orderSettled.filter((r) => r.status === "rejected");
    if (orderFailures.length > 0) {
      const first = orderFailures[0] as PromiseRejectedResult;
      const msg =
        orderFailures.length === 1
          ? (first.reason instanceof Error ? first.reason.message : "Failed to load order")
          : `${orderFailures.length} order(s) failed to load`;
      toast.error(msg);
      throw new Error(msg);
    }
    const orders: ProductionOrder[] = orderSettled
      .filter((r): r is PromiseFulfilledResult<ProductionOrder> => r.status === "fulfilled")
      .map((r) => r.value);
    if (orders.length === 0) {
      const msg = "Could not load order data";
      toast.error(msg);
      throw new Error(msg);
    }
    const articles: Article[] = [];
    for (const item of items) {
      const poId = typeof item.productionOrder === "string"
        ? item.productionOrder
        : (item.productionOrder as { id?: string; _id?: string })?.id ??
          (item.productionOrder as { _id?: string })?._id ?? "";
      const order = orders.find((o) => o.id === poId);
      if (!order) continue;
      const article = order.articles.find((a) => (a.id || a._id) === item.article);
      if (article) articles.push(article);
    }
    if (articles.length === 0) {
      const msg = "Could not load article data";
      toast.error(msg);
      throw new Error(msg);
    }
    const firstPoId = typeof items[0].productionOrder === "string"
      ? items[0].productionOrder
      : (items[0].productionOrder as { id?: string; _id?: string })?.id ??
        (items[0].productionOrder as { _id?: string })?._id ?? "";
    const firstOrder = orders.find((o) => o.id === firstPoId);
    if (!firstOrder) {
      const msg = "Could not find order for first item";
      toast.error(msg);
      throw new Error(msg);
    }
    const syntheticOrder: ProductionOrder = {
      ...firstOrder,
      id: firstOrder.id,
      articles,
    };
    setSelectedOrder(syntheticOrder);
    const initialData: { [key: string]: { completedQuantity: number; remarks: string; m4Quantity: number } } = {};
    const firstArticleId = articles[0].id || articles[0]._id;
    if (firstArticleId) {
      initialData[firstArticleId] = {
        completedQuantity: 0,
        remarks: articles[0].remarks || "",
        m4Quantity: 0,
      };
    }
    setUpdateData(initialData);
    setUpdateModalReadOnlyFromIndex(1);
    setUpdateModalAssignment(assignmentForModal);
    let cutoff = cutoffQuantityForActiveNeedle(assignmentForModal.machine, assignmentForModal.activeNeedle ?? "");
    if (cutoff === null) {
      const mid = machineIdFromAssignmentMachine(assignmentForModal.machine);
      if (mid) {
        try {
          const fullMachine = await machinesService.getMachine(mid);
          cutoff = cutoffQuantityForActiveNeedle(fullMachine as unknown, assignmentForModal.activeNeedle ?? "");
        } catch {
          cutoff = null;
        }
      }
    }
    setUpdateModalNeedleCutoff(cutoff);
    setUpdateModalAssignmentItems(items);
    setInitialUpdateData(JSON.parse(JSON.stringify(initialData)));
    setShowUpdateModal(true);
  };

  /** Update item status from update modal (when opened from machine view). */
  const handleModalItemStatusChange = async (itemId: string, newStatus: OrderStatusType) => {
    if (!updateModalAssignment?.id || !itemId) return;
    setUpdatingStatusItemId(itemId);
    try {
      const updated = await updateAssignmentItemStatus(updateModalAssignment.id, itemId, newStatus);
      setUpdateModalAssignment(updated);
      setUpdateModalAssignmentItems((prev) =>
        prev?.map((p) => updated.productionOrderItems?.find((i) => (i.itemId ?? (i as any).id) === p.itemId) ?? p) ?? prev
      );
      toast.success("Status updated");
    } catch (e) {
      const msg = e instanceof Error ? e.message : (e as { message?: string })?.message ?? "Failed to update status";
      toast.error(msg);
      alert(msg);
    } finally {
      setUpdatingStatusItemId(null);
    }
  };

  /** Open complete-confirm modal with article summary; on Yes, mark status Completed then close drawer and refresh. */
  const openCompleteConfirmModal = (data: {
    articleNumber: string;
    orderNumber: string;
    transferredWeight: number | null;
    m4Qty: number;
    transferQty: number;
    remainingQty: number;
    receivedQty: number;
    itemId: string;
  }) => {
    setCompleteConfirmData(data);
    setShowCompleteConfirmModal(true);
  };

  const handleCompleteConfirmYes = async () => {
    if (!completeConfirmData || !updateModalAssignment?.id) return;
    setCompletingStatus(true);
    try {
      await updateAssignmentItemStatus(updateModalAssignment.id, completeConfirmData.itemId, OrderStatus.COMPLETED);
      setUpdateModalAssignment(null);
      setUpdateModalNeedleCutoff(null);
      setUpdateModalAssignmentItems(null);
      setUpdateModalReadOnlyFromIndex(undefined);
      setShowCompleteConfirmModal(false);
      setCompleteConfirmData(null);
      setShowUpdateModal(false);
      setSelectedOrder(null);
      setUpdateData({});
      setInitialUpdateData({});
      toast.success("Article marked as Completed");
      loadOrders();
      if (activeTab === "article-view") void loadArticleViewOrders();
      setMachineViewRefreshTrigger((t) => t + 1);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Failed to update status";
      toast.error(msg);
    } finally {
      setCompletingStatus(false);
    }
  };

  /** Open short-close confirm; stops knitting and sends remaining yarn to return queue. */
  const openShortCloseConfirmModal = (data: {
    articleNumber: string;
    orderNumber: string;
    transferQty: number;
    remainingQty: number;
    receivedQty: number;
    itemId: string;
  }) => {
    setShortCloseConfirmData(data);
    setShowShortCloseConfirmModal(true);
  };

  const handleShortCloseConfirmYes = async () => {
    if (!shortCloseConfirmData || !updateModalAssignment?.id) return;
    setShortClosingStatus(true);
    try {
      await updateAssignmentItemStatus(
        updateModalAssignment.id,
        shortCloseConfirmData.itemId,
        OrderStatus.SHORT_CLOSE
      );
      setUpdateModalAssignment(null);
      setUpdateModalNeedleCutoff(null);
      setUpdateModalAssignmentItems(null);
      setUpdateModalReadOnlyFromIndex(undefined);
      setShowShortCloseConfirmModal(false);
      setShortCloseConfirmData(null);
      setShowUpdateModal(false);
      setSelectedOrder(null);
      setUpdateData({});
      setInitialUpdateData({});
      toast.success("Article short closed — remaining yarn queued for return");
      loadOrders();
      if (activeTab === "article-view") void loadArticleViewOrders();
      setMachineViewRefreshTrigger((t) => t + 1);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Failed to short close article";
      toast.error(msg);
    } finally {
      setShortClosingStatus(false);
    }
  };

  /** Ask for yarn from update modal (when opened from machine view). */
  const handleModalAskForYarn = async (itemId: string) => {
    if (!updateModalAssignment?.id || !itemId) return;
    setUpdatingYarnItemId(itemId);
    try {
      const updated = await updateAssignmentItemYarnIssueStatus(updateModalAssignment.id, itemId, "In Progress");
      setUpdateModalAssignment(updated);
      setUpdateModalAssignmentItems((prev) =>
        prev?.map((p) => updated.productionOrderItems?.find((i) => (i.itemId ?? (i as any).id) === p.itemId) ?? p) ?? prev
      );
      toast.success("Yarn issue status set to In Progress");
    } catch (e) {
      const msg = e instanceof Error ? e.message : (e as { message?: string })?.message ?? "Failed to update yarn status";
      toast.error(msg);
      alert(msg);
    } finally {
      setUpdatingYarnItemId(null);
    }
  };

  const handleTransferArticle = (article: any) => {
    setSelectedArticle(article);
    setShowTransferModal(true);
  };

  const closeTransferModal = () => {
    setShowTransferModal(false);
    setSelectedArticle(null);
  };

  const handleTransferSuccess = () => {
    // Reload orders to get updated data
    loadOrders();
    if (activeTab === "article-view") void loadArticleViewOrders();
  };

  // Load article logs
  const loadArticleLogs = async (articleId: string) => {
    setLogsLoading(true);
    try {
      console.log('Loading logs for article ID:', articleId);
      console.log('API URL will be:', `${API_BASE_URL}/production/logs/article/${articleId}`);
      
      const response = await productionService.getArticleLogs(articleId);
      
      console.log('Article logs response:', response);
      
      if (response.success) {
        console.log('Article logs data:', response.data);
        setArticleLogs(response.data.results || []);
      } else {
        console.error('Failed to load article logs:', response.error);
        toast.error('Failed to load article logs');
        setArticleLogs([]);
      }
    } catch (error: any) {
      console.error('Error loading article logs:', error);
      toast.error(error.message || 'Failed to load article logs');
      setArticleLogs([]);
    } finally {
      setLogsLoading(false);
    }
  };

  const handleLogsArticleSelect = (articleId: string) => {
    console.log('Selected article ID for logs:', articleId);
    setSelectedLogArticleId(articleId);
    loadArticleLogs(articleId);
  };

  const handleQuantityChange = (articleId: string, value: number) => {
    setUpdateData(prev => ({
      ...prev,
      [articleId]: {
        ...prev[articleId],
        completedQuantity: value
      }
    }));
  };

  const handleRemarksChange = (articleId: string, value: string) => {
    setUpdateData(prev => ({
      ...prev,
      [articleId]: {
        ...prev[articleId],
        remarks: value
      }
    }));
  };

  const handleM4QuantityChange = (articleId: string, value: number) => {
    setUpdateData(prev => ({
      ...prev,
      [articleId]: {
        ...prev[articleId],
        m4Quantity: value
      }
    }));
  };

  /** True if any editable article has different data than initial (so Update Order button should be enabled). */
  const hasUpdateDataChanges = React.useMemo(() => {
    if (!selectedOrder) return false;
    const readOnlyFrom = updateModalReadOnlyFromIndex ?? selectedOrder.articles.length;
    for (let idx = 0; idx < readOnlyFrom; idx++) {
      const article = selectedOrder.articles[idx];
      const articleId = article?.id || article?._id;
      if (!articleId) continue;
      const current = updateData[articleId];
      const initial = initialUpdateData[articleId];
      if (!current) continue;
      const init = initial ?? { completedQuantity: 0, remarks: article.remarks ?? '', m4Quantity: 0 };
      if (
        current.completedQuantity !== init.completedQuantity ||
        current.remarks !== init.remarks ||
        current.m4Quantity !== init.m4Quantity
      ) {
        return true;
      }
    }
    return false;
  }, [selectedOrder, updateData, initialUpdateData, updateModalReadOnlyFromIndex]);

  /** Articles whose knit-done increment exceeds planned + 15% buffer (transfer or completed). */
  const quantityBufferViolations = React.useMemo(() => {
    if (!selectedOrder || !showUpdateModal) return [];
    const readOnlyFrom = updateModalReadOnlyFromIndex ?? selectedOrder.articles.length;
    const violations: Array<{
      articleNumber: string;
      check: ReturnType<typeof checkKnittingQuantityBuffer>;
    }> = [];

    for (let idx = 0; idx < readOnlyFrom; idx++) {
      const article = selectedOrder.articles[idx];
      const articleId = article?.id || article?._id;
      if (!articleId) continue;

      const knitDoneInput = updateData[articleId]?.completedQuantity ?? 0;
      const check = checkKnittingQuantityBuffer(
        article.plannedQuantity || 0,
        article.floorQuantities?.knitting?.transferred || 0,
        article.floorQuantities?.knitting?.completed ?? 0,
        knitDoneInput
      );

      if (check.exceedsBuffer) {
        violations.push({
          articleNumber: article.articleNumber || `Article ${idx + 1}`,
          check,
        });
      }
    }

    return violations;
  }, [selectedOrder, updateData, updateModalReadOnlyFromIndex, showUpdateModal]);

  const hasQuantityBufferViolation = quantityBufferViolations.length > 0;

  /** Knit-done quantities entered in the update form (shown in weight/container modals). */
  const pendingKnitDoneEntries = React.useMemo((): KnitDoneEntry[] => {
    if (!selectedOrder) return [];
    const readOnlyFrom = updateModalReadOnlyFromIndex ?? selectedOrder.articles.length;
    const entries: KnitDoneEntry[] = [];

    for (let idx = 0; idx < readOnlyFrom; idx++) {
      const article = selectedOrder.articles[idx];
      const articleId = article?.id || article?._id;
      if (!articleId) continue;
      const quantity = updateData[articleId]?.completedQuantity ?? 0;
      if (quantity > 0) {
        entries.push({
          articleNumber: article.articleNumber || `Article ${idx + 1}`,
          quantity,
        });
      }
    }

    return entries;
  }, [selectedOrder, updateData, updateModalReadOnlyFromIndex]);

  /** True when any editable article has knit-done increment > 0. */
  const hasKnitDoneInput = React.useMemo(() => {
    if (!selectedOrder) return false;
    const readOnlyFrom = updateModalReadOnlyFromIndex ?? selectedOrder.articles.length;

    for (let idx = 0; idx < readOnlyFrom; idx++) {
      const article = selectedOrder.articles[idx];
      const articleId = article?.id || article?._id;
      if (!articleId) continue;
      if ((updateData[articleId]?.completedQuantity ?? 0) > 0) return true;
    }

    return false;
  }, [selectedOrder, updateData, updateModalReadOnlyFromIndex]);

  /** Articles with M4+ increment and no knit-done on the same row (M4-only path). */
  const pendingM4OnlyEntries = React.useMemo((): M4ConfirmEntry[] => {
    if (!selectedOrder) return [];
    const readOnlyFrom = updateModalReadOnlyFromIndex ?? selectedOrder.articles.length;
    const entries: M4ConfirmEntry[] = [];

    for (let idx = 0; idx < readOnlyFrom; idx++) {
      const article = selectedOrder.articles[idx];
      const articleId = article?.id || article?._id;
      if (!articleId) continue;

      const m4Increment = updateData[articleId]?.m4Quantity ?? 0;
      const knitDoneInput = updateData[articleId]?.completedQuantity ?? 0;
      if (m4Increment > 0 && knitDoneInput <= 0) {
        const currentM4 = article.floorQuantities?.knitting?.m4Quantity || 0;
        entries.push({
          articleId,
          articleNumber: article.articleNumber || `Article ${idx + 1}`,
          m4Increment,
          currentM4,
          newTotalM4: currentM4 + m4Increment,
        });
      }
    }

    return entries;
  }, [selectedOrder, updateData, updateModalReadOnlyFromIndex]);

  /**
   * Routes Update Order: knit-done → weight/container flow; M4-only → confirm popup.
   */
  const handleUpdateOrderClick = () => {
    if (hasKnitDoneInput) {
      setShowWeightModal(true);
      return;
    }

    if (pendingM4OnlyEntries.length > 0) {
      setShowM4ConfirmModal(true);
      return;
    }

    toast.error('Enter knit done quantity or M4 quantity to update.');
  };

  /**
   * Saves M4 defect quantity only — no weight, container, or transfer.
   */
  const handleM4OnlySubmit = async () => {
    if (!selectedOrder || pendingM4OnlyEntries.length === 0) return;

    const userId = user?.id ?? user?._id;
    const floorSupervisorId = user?.id ?? user?._id;
    if (!userId || !floorSupervisorId) {
      toast.error('User session required to save M4 quantity.');
      return;
    }

    const machineIdFromModal = updateModalAssignment
      ? machineIdFromAssignmentMachine(updateModalAssignment.machine)
      : null;

    try {
      setM4ConfirmSubmitting(true);

      const savedM4: string[] = [];
      for (const entry of pendingM4OnlyEntries) {
        const article = selectedOrder.articles.find((a) => (a.id || a._id) === entry.articleId);
        if (!article) continue;

        const update = updateData[entry.articleId];
        const progressData: {
          m4Quantity: number;
          userId: string;
          floorSupervisorId: string;
          remarks?: string;
          machineId?: string;
        } = {
          m4Quantity: entry.newTotalM4,
          userId,
          floorSupervisorId,
        };

        if (update?.remarks !== undefined && update.remarks !== (article.remarks ?? '')) {
          progressData.remarks = update.remarks;
        }
        if (machineIdFromModal) {
          progressData.machineId = machineIdFromModal;
        }

        const label = article.articleNumber ?? entry.articleId;
        try {
          const response = await productionService.updateArticleProgress(
            'Knitting',
            selectedOrder.id,
            article._id || article.id,
            progressData
          );
          if (!response.success) {
            throw new Error(response.error?.message || 'Failed to update M4 quantity');
          }
          savedM4.push(label);
        } catch (err) {
          const msg = err instanceof Error ? err.message : 'Failed to update M4 quantity';
          if (savedM4.length > 0) {
            throw new Error(
              `M4 saved for ${savedM4.join(', ')} but failed on ${label}: ${msg}. Supervisor may need to correct.`
            );
          }
          throw err;
        }
      }

      toast.success('M4 quantity saved successfully');
      closeUpdateModal();
      if (activeTab === 'orders') void loadOrders();
      if (activeTab === 'article-view') void loadArticleViewOrders();
      setMachineViewRefreshTrigger((prev) => prev + 1);
    } catch (error: unknown) {
      console.error('Error saving M4 quantity:', error);
      const message = error instanceof Error ? error.message : 'Failed to save M4 quantity';
      toast.error(message);
    } finally {
      setM4ConfirmSubmitting(false);
      setShowM4ConfirmModal(false);
    }
  };

  /** One article after another; stops on first failure (no parallel partial commits). */
  const persistKnittingProgressUpdates = async (weight?: number): Promise<boolean> => {
    if (!selectedOrder) return false;

    setSubmittingProgress(true);
    try {
      const userId = user?.id ?? user?._id;
      const floorSupervisorId = user?.id ?? user?._id;
      if (!userId || !floorSupervisorId) {
        toast.error('User session required to update order.');
        return false;
      }

      const readOnlyFrom = updateModalReadOnlyFromIndex ?? selectedOrder.articles.length;
      const machineIdFromModal = updateModalAssignment
        ? machineIdFromAssignmentMachine(updateModalAssignment.machine)
        : null;

      type ProgressQueueItem = {
        article: (typeof selectedOrder.articles)[0];
        update: { completedQuantity: number; remarks: string; m4Quantity: number };
        articleId: string;
      };
      const queue: ProgressQueueItem[] = [];
      for (let idx = 0; idx < readOnlyFrom; idx++) {
        const article = selectedOrder.articles[idx];
        const articleId = article?.id || article?._id;
        if (!articleId) continue;
        const update = updateData[articleId];
        if (!update) continue;
        const knitInc = update.completedQuantity ?? 0;
        const m4Inc = update.m4Quantity ?? 0;
        if (knitInc <= 0 && m4Inc <= 0) continue;
        queue.push({ article, update, articleId });
      }

      if (queue.length === 0) {
        toast.error('No knitting quantity to save.');
        return false;
      }

      let weightApplied = false;
      const savedLabels: string[] = [];
      for (const { article, update } of queue) {
        const label = article.articleNumber ?? (article.id || article._id || '');
        const currentM4Quantity = article.floorQuantities?.knitting?.m4Quantity || 0;
        const m4QuantityToSend = currentM4Quantity + (update.m4Quantity ?? 0);
        const previousWeight = article.floorQuantities?.knitting?.weight ?? 0;
        const userEnteredWeight =
          !weightApplied && weight != null && !Number.isNaN(weight) ? weight : 0;
        if (userEnteredWeight > 0) weightApplied = true;
        const totalWeightToSend = previousWeight + userEnteredWeight;

        const progressData = {
          completedQuantity: update.completedQuantity,
          remarks: update.remarks,
          m4Quantity: m4QuantityToSend,
          weight: totalWeightToSend,
          userId,
          floorSupervisorId,
          ...(machineIdFromModal ? { machineId: machineIdFromModal } : {}),
        };

        const response = await productionService.updateArticleProgress(
          'Knitting',
          selectedOrder.id,
          article._id || article.id,
          progressData
        );
        if (!response.success) {
          const apiMsg = response.error?.message || 'Failed to update article';
          if (savedLabels.length > 0) {
            throw new Error(
              `Saved ${savedLabels.join(', ')} but failed on ${label}: ${apiMsg}. Supervisor may need to correct quantities.`
            );
          }
          throw new Error(apiMsg);
        }
        savedLabels.push(label);
      }

      return true;
    } catch (error: unknown) {
      console.error('Error updating order:', error);
      const message = error instanceof Error ? error.message : 'Failed to update order';
      toast.error(
        message.includes('Saved ') && message.includes('but failed on')
          ? message
          : `Update failed — nothing was saved. ${message}`
      );
      return false;
    } finally {
      setSubmittingProgress(false);
    }
  };

  const handleUpdateSubmit = async (
    weight?: number,
    options?: { deferClose?: boolean; persist?: boolean }
  ): Promise<boolean> => {
    if (!selectedOrder) return false;

    let hasValidCompletedQuantity = false;
    for (const article of selectedOrder.articles) {
      const articleId = article.id || article._id;
      if (articleId && updateData[articleId] && (updateData[articleId].completedQuantity ?? 0) > 0) {
        hasValidCompletedQuantity = true;
        break;
      }
    }
    if (!hasValidCompletedQuantity) {
      toast.error(
        'Knitting completed quantity cannot be empty. Please enter a value greater than 0 for at least one article.'
      );
      return false;
    }

    if (hasQuantityBufferViolation) {
      const first = quantityBufferViolations[0];
      toast.error(
        `${first.articleNumber}: transfer/knit done exceeds planned + 15% buffer (max ${Math.round(first.check.maxAllowed).toLocaleString()}).`
      );
      return false;
    }

    for (const article of selectedOrder.articles) {
      const articleId = article.id || article._id;
      if (!articleId) continue;
      const update = updateData[articleId];
      if (!update) continue;
      const completedError = getHalfStepQuantityError(update.completedQuantity, 'Knit done');
      if (completedError) {
        toast.error(`${article.articleNumber ?? articleId}: ${HALF_STEP_QTY_ERROR}`);
        return false;
      }
      const m4Error = getHalfStepQuantityError(update.m4Quantity ?? 0, 'M4 quantity');
      if (m4Error && (update.m4Quantity ?? 0) > 0) {
        toast.error(`${article.articleNumber ?? articleId}: ${HALF_STEP_QTY_ERROR}`);
        return false;
      }
    }

    if (options?.persist === false) {
      return true;
    }

    const ok = await persistKnittingProgressUpdates(weight);
    if (!ok) return false;

    if (!options?.deferClose) {
      toast.success('Order updated successfully');
      closeUpdateModal();
      if (activeTab === 'orders') void loadOrders();
      else if (activeTab === 'article-view') void loadArticleViewOrders();
      setMachineViewRefreshTrigger((prev) => prev + 1);
    }
    return true;
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    setSelectedOrders([]);
    setSelectAll(false);
  };

  const handleItemsPerPageChange = (newItemsPerPage: number) => {
    setItemsPerPage(newItemsPerPage);
    setCurrentPage(1);
    setSelectedOrders([]);
    setSelectAll(false);
  };

  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setCurrentPage(1);
    setSelectedOrders([]);
    setSelectAll(false);
  };

  const clearFilters = () => {
    setFilters({
      status: '',
      priority: '',
      linkingType: '',
      floor: ''
    });
    setSearchQuery('');
    setCurrentPage(1);
    setSelectedOrders([]);
    setSelectAll(false);
  };

  const hasActiveFilters = searchQuery || Object.values(filters).some(value => value !== '');

  const getStatusBadge = (status: string) => {
    const statusClasses = {
      'Pending': 'bg-yellow-100 text-yellow-800',
      'In Progress': 'bg-blue-100 text-blue-800',
      'Completed': 'bg-green-100 text-green-800',
      'On Hold': 'bg-red-100 text-red-800',
      'Short Close': 'bg-orange-100 text-orange-800'
    };
    return statusClasses[status as keyof typeof statusClasses] || 'bg-gray-100 text-gray-800';
  };

  const getPriorityBadge = (priority: string) => {
    const priorityClasses = {
      'Urgent': 'bg-red-100 text-red-800',
      'High': 'bg-orange-100 text-orange-800',
      'Medium': 'bg-yellow-100 text-yellow-800',
      'Low': 'bg-green-100 text-green-800'
    };
    return priorityClasses[priority as keyof typeof priorityClasses] || 'bg-gray-100 text-gray-800';
  };

  const toastWide = { maxWidth: "480px", whiteSpace: "pre-line" as const };

  const handlePrintKnittingContainerLabel = useCallback(async () => {
    if (!selectedOrder || !containerArticleId) return;
    const qrPayload = buildKnittingArticleLabelQr(selectedOrder, containerArticleId);
    if (!qrPayload) {
      toast.error("Could not build label QR — missing order or article id");
      return;
    }
    if (!isQZLoaded()) {
      toast.error("QZ Tray script not loaded. Wait a few seconds and try again.");
      return;
    }
    if (!qzStatus.connected) {
      toast.error(
        "QZ Tray is not connected.\n\n" +
          "1) Open the QZ Tray desktop app (menu bar / system tray).\n" +
          "2) Click the QZ status in the page header to connect.\n" +
          "3) When prompted: check \"Remember this decision\", then Allow.\n\n" +
          "Install: https://qz.io/download/",
        { duration: 12000, style: toastWide }
      );
      return;
    }
    if (!qzStatus.printer) {
      toast.error(
        "No default printer from QZ Tray.\n\n" +
          "Set a default printer in your OS (Printers & scanners), then click the QZ status in the header to refresh.",
        { duration: 9000, style: toastWide }
      );
      return;
    }

    const article = selectedOrder.articles.find(
      (a) => a._id === containerArticleId || a.id === containerArticleId
    );
    const articleNumber = article?.articleNumber ?? article?.factoryCode ?? "—";

    setContainerLabelPrinting(true);
    const toastId = toast.loading("Sending label to printer…");
    try {
      const result = await sendKnittingContainerLabelPrintJob(qrPayload, articleNumber);
      toast.dismiss(toastId);
      if (result.success) {
        toast.success(`Printed ${result.printed} label(s) — ${qzStatus.printer.name}`);
      } else {
        toast.error(result.error || "Print failed", { duration: 10000, style: toastWide });
      }
    } catch (e) {
      toast.dismiss(toastId);
      const msg = e instanceof Error ? e.message : String(e);
      toast.error(msg, { duration: 10000, style: toastWide });
    } finally {
      setContainerLabelPrinting(false);
    }
  }, [selectedOrder, containerArticleId, qzStatus.connected, qzStatus.printer]);

  const handleTestKnittingContainerLabelPrint = useCallback(() => {
    if (!selectedOrder || !containerArticleId) return;
    const qrPayload = buildKnittingArticleLabelQr(selectedOrder, containerArticleId);
    if (!qrPayload) {
      toast.error("Could not build label QR — missing order or article id");
      return;
    }
    const article = selectedOrder.articles.find(
      (a) => a._id === containerArticleId || a.id === containerArticleId
    );
    const articleNumber = article?.articleNumber ?? article?.factoryCode ?? "—";
    const opened = openKnittingContainerLabelBrowserPrint({
      qrPayload,
      articleNumber,
      orderNumber: selectedOrder.orderNumber ?? String(selectedOrder.id ?? ""),
    });
    if (!opened) {
      toast.error("Popup blocked. Allow popups for this site to open the test print preview.");
      return;
    }
    toast.success("Test label preview opened — use Print in the popup (no QZ Tray needed)");
  }, [selectedOrder, containerArticleId]);

  const clearQrArticlePin = useCallback(() => {
    setQrPinnedArticleOrders(null);
    setHighlightedArticleRowKey(null);
  }, []);

  const handleArticleQrScan = useCallback(
    async (raw: string): Promise<ArticleQrScanFeedback> => {
      setArticleQrScanLoading(true);
      setArticleQrScanFeedback({ type: "info", message: "Loading Knitting orders…" });
      try {
        const response = await productionService.getFloorOrders(
          "Knitting",
          { page: 1, limit: KNITTING_ARTICLE_VIEW_ORDER_LIMIT, articleView: true },
          { cache: "no-store" }
        );

        if (!response.success) {
          const message =
            response.error?.message ??
            "Could not load Knitting orders. Check API connection and try again.";
          setArticleQrScanFeedback({ type: "error", message });
          toast.error(message, { duration: 6000 });
          return { type: "error", message };
        }

        const allOrders = response.data.results ?? [];
        if (allOrders.length === 0) {
          const message = "No orders returned for Knitting.";
          setArticleQrScanFeedback({ type: "error", message });
          toast.error(message, { duration: 6000 });
          return { type: "error", message };
        }

        setArticleViewOrders(allOrders);
        const lookupOrders = filterOrdersByReceivedQuantity(allOrders);
        const resolved = resolveProductionArticleQrScan(
          raw,
          allOrders,
          lookupOrders,
          "knitting",
          "Knitting"
        );

        setArticleQrScanFeedback(resolved.feedback);

        if (resolved.status !== "found") {
          toast.error(resolved.feedback.message, { duration: 6000 });
          return resolved.feedback;
        }

        setQrPinnedArticleOrders(resolved.singleArticleOrders);
        setShowAllKnittingArticles(true);
        setActiveTab("article-view");
        setHighlightedArticleRowKey(resolved.rowKey);
        setFocusArticleRowKey(resolved.rowKey);
        toast.success(resolved.feedback.message, { duration: 4000 });
        window.setTimeout(() => setShowArticleQrScanDrawer(false), 500);
        return resolved.feedback;
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Failed to look up article from QR scan.";
        const feedback: ArticleQrScanFeedback = { type: "error", message };
        setArticleQrScanFeedback(feedback);
        toast.error(message, { duration: 6000 });
        return feedback;
      } finally {
        setArticleQrScanLoading(false);
      }
    },
    []
  );

  const openArticleQrScanDrawer = useCallback(() => {
    setArticleQrScanFeedback(null);
    setShowArticleQrScanDrawer(true);
  }, []);

  return (
    <div className="main-content !p-[10px]">
      <Seo title="Knitting Floor Supervisor Dashboard"/>
      <QZTrayLoader />
      <QZTrayUntrustedWarning />
      <QZTrayRequestBlocked />

      <div className="bg-white shadow-sm border border-gray-300 overflow-hidden mx-0">
        <div className="p-[10px]">
          {/* Header - items page style (match supervisor) */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
            <div className="flex items-center gap-2">
              <div className="w-[3px] h-5 bg-purple-600 rounded-full"></div>
              <h1 className="text-sm font-bold text-gray-800">Knitting Floor Supervisor</h1>
              <span className="bg-gray-100 text-gray-500 text-[10px] font-bold px-1.5 py-0.5 rounded shadow-sm">
                {totalResults}
              </span>
              <HelpIcon
                title="Knitting Floor Supervisor Dashboard"
                content={
                  <div className="space-y-4">
                    <div>
                      <h4 className="font-semibold text-lg mb-2">What is this page?</h4>
                      <p className="text-gray-700">
                        This is the Knitting Floor Supervisor Dashboard where you can view and update production orders that are currently on the Knitting floor.
                      </p>
                    </div>
                    <div>
                      <h4 className="font-semibold text-lg mb-2">What can you do here?</h4>
                      <ul className="list-disc list-inside space-y-1 text-gray-700">
                        <li><strong>View Orders:</strong> See all orders with articles on the Knitting floor</li>
                        <li><strong>Update Progress:</strong> Click "Update" to modify completed quantities and add remarks</li>
                        <li><strong>Track Articles:</strong> Monitor individual article progress and status</li>
                        <li><strong>Add Remarks:</strong> Add notes and comments for each article</li>
                        <li><strong>Filter & Search:</strong> Use filters and search to find specific orders</li>
                        <li><strong>Overproduction:</strong> Allow knitting to produce more than planned quantity</li>
                        <li><strong>M4 Defect Tracking:</strong> Track major defects from knitting machine</li>
                      </ul>
                    </div>
                  </div>
                }
              />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="bg-gray-50 px-2 py-1 rounded border border-gray-200">
                <QZTrayStatus onStatusChange={setQzStatus} />
              </div>
              <button
                type="button"
                className="flex items-center gap-1.5 px-3 py-1.5 bg-purple-600 text-white text-[11px] font-bold rounded hover:bg-purple-700 transition-colors shadow-sm"
                onClick={openArticleQrScanDrawer}
                title="Scan label QR (PA|orderId|articleId)"
              >
                <i className="ri-qr-scan-2-line text-xs" aria-hidden />
                Scan label QR
              </button>
              <button
                type="button"
                className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-gray-300 text-[#495057] text-[11px] font-bold rounded hover:bg-gray-50 transition-colors shadow-sm"
                onClick={() => {
                  loadOrders();
                  if (activeTab === "article-view") void loadArticleViewOrders();
                }}
                disabled={isLoading || submittingProgress || (activeTab === "article-view" && articleViewLoading)}
                title="Refresh Orders"
              >
                <i className={`ri-refresh-line text-xs ${isLoading || articleViewLoading ? 'animate-spin' : ''}`}></i> Refresh
              </button>
            </div>
          </div>

          {/* Small stat cards - items page style (match supervisor) */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-4">
            <div className="bg-blue-50 border border-blue-100 rounded p-2 flex items-center justify-between">
              <span className="text-[10px] font-bold text-blue-700 uppercase tracking-wide">In Progress</span>
              <span className="text-sm font-bold text-blue-900">{orders.filter(o => o.status === 'In Progress').length}</span>
            </div>
            <div className="bg-green-50 border border-green-100 rounded p-2 flex items-center justify-between">
              <span className="text-[10px] font-bold text-green-700 uppercase tracking-wide">Completed</span>
              <span className="text-sm font-bold text-green-900">{orders.filter(o => o.status === 'Completed').length}</span>
            </div>
            <div className="bg-yellow-50 border border-yellow-100 rounded p-2 flex items-center justify-between">
              <span className="text-[10px] font-bold text-yellow-700 uppercase tracking-wide">Pending</span>
              <span className="text-sm font-bold text-yellow-900">{orders.filter(o => o.status === 'Pending').length}</span>
            </div>
            <div className="bg-red-50 border border-red-100 rounded p-2 flex items-center justify-between">
              <span className="text-[10px] font-bold text-red-700 uppercase tracking-wide">On Hold</span>
              <span className="text-sm font-bold text-red-900">{orders.filter(o => o.status === 'On Hold').length}</span>
            </div>
          </div>

          {/* Tabs: Orders | Machine view */}
          <div className="flex border-b border-gray-300 mb-0">
            {!isUserRole && (
              <button
                type="button"
                className={`px-3 py-2 text-[11px] font-bold border-b-2 transition-colors ${activeTab === "orders" ? "border-purple-600 text-purple-600" : "border-transparent text-gray-500 hover:text-gray-700"}`}
                onClick={() => setActiveTab("orders")}
              >
                Orders
              </button>
            )}
            <button
              type="button"
              className={`px-3 py-2 text-[11px] font-bold border-b-2 transition-colors ${activeTab === "machine-view" ? "border-purple-600 text-purple-600" : "border-transparent text-gray-500 hover:text-gray-700"}`}
              onClick={() => setActiveTab("machine-view")}
            >
              Machine view
            </button>
            <button
              type="button"
              className={`px-3 py-2 text-[11px] font-bold border-b-2 transition-colors ${activeTab === "article-view" ? "border-purple-600 text-purple-600" : "border-transparent text-gray-500 hover:text-gray-700"}`}
              onClick={() => setActiveTab("article-view")}
            >
              Article view
            </button>
            <button
              type="button"
              className={`px-3 py-2 text-[11px] font-bold border-b-2 transition-colors ${activeTab === "planning" ? "border-purple-600 text-purple-600" : "border-transparent text-gray-500 hover:text-gray-700"}`}
              onClick={() => setActiveTab("planning")}
            >
              Planning
            </button>
            <button
              type="button"
              className={`px-3 py-2 text-[11px] font-bold border-b-2 transition-colors ${activeTab === "report-data" ? "border-purple-600 text-purple-600" : "border-transparent text-gray-500 hover:text-gray-700"}`}
              onClick={() => setActiveTab("report-data")}
            >
              Report & Data
            </button>
          </div>
        </div>

        {/* Content: Orders | Machine view | Article view */}
        <div className="min-h-[300px]">
          {activeTab === "machine-view" ? (
            <MachineViewTab
              onOpenEditModal={handleOpenUpdateModalFromMachine}
              refreshTrigger={machineViewRefreshTrigger}
              canShowSettings={!isUserRole || canChangeKnittingYarnStatus}
              canChangeYarnStatus={canChangeKnittingYarnStatus}
            />
          ) : activeTab === "planning" ? (
            <MachineArticlePlanningTab refreshTrigger={machineViewRefreshTrigger} />
          ) : activeTab === "report-data" ? (
            <MachineArticleKnittingReportTab refreshTrigger={machineViewRefreshTrigger} />
          ) : activeTab === "article-view" ? (
            <ArticleViewTab
              orders={articleTabOrders}
              isLoading={articleViewLoading}
              showAllArticles={showAllKnittingArticles}
              onShowAllArticlesChange={(show) => {
                setShowAllKnittingArticles(show);
                if (!show) clearQrArticlePin();
              }}
              itemsPerPage={itemsPerPage}
              onItemsPerPageChange={handleItemsPerPageChange}
              onViewOrder={handleViewOrder}
              getStatusBadge={getStatusBadge}
              getPriorityBadge={getPriorityBadge}
              highlightedRowKey={highlightedArticleRowKey}
              focusRowKey={focusArticleRowKey}
              onFocusRowHandled={() => setFocusArticleRowKey(null)}
              onScanQrClick={openArticleQrScanDrawer}
              qrScanPinned={Boolean(qrPinnedArticleOrders)}
              onClearQrScanFilter={clearQrArticlePin}
            />
          ) : (
            <>
          <div className="p-[10px] flex flex-wrap items-center gap-2 border-b border-gray-300">
            <button
              type="button"
              className={`flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-bold rounded border transition-colors ${showFilters ? 'bg-purple-600 text-white border-purple-600' : 'bg-white border-gray-300 text-[#495057] hover:bg-gray-50'}`}
              onClick={() => setShowFilters(!showFilters)}
            >
              <i className="ri-filter-3-line text-xs"></i> Filters {hasActiveFilters && <span className="ml-1">●</span>}
            </button>
            {hasActiveFilters && (
              <button type="button" className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-gray-300 text-[11px] font-bold rounded hover:bg-gray-50" onClick={clearFilters}>
                <i className="ri-close-line text-xs"></i> Clear
              </button>
            )}
            <div className="relative flex-1 min-w-[140px] max-w-[240px]">
              <input
                type="text"
                className="bg-white border border-gray-300 pl-8 pr-3 py-1.5 text-[11px] rounded focus:ring-1 focus:ring-purple-300 focus:border-purple-500 w-full placeholder:text-gray-400 font-medium"
                placeholder="Search order, article..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <i className="ri-search-line absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 text-xs"></i>
            </div>
            <select
              className="bg-white border border-gray-300 text-[#495057] text-[11px] font-medium rounded px-3 py-1.5"
              value={itemsPerPage}
              onChange={(e) => handleItemsPerPageChange(Number(e.target.value))}
            >
              <option value={10}>Show 10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
              <option value={200}>200</option>
              <option value={300}>300</option>
            </select>
          </div>

          {showFilters && (
            <div className="p-[10px] bg-gray-50 border-b border-gray-300 flex flex-wrap gap-2">
              <select className="bg-white border border-gray-300 text-[11px] rounded px-2 py-1.5" value={filters.status} onChange={(e) => handleFilterChange('status', e.target.value)}>
                <option value="">All Status</option>
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
                <option value="On Hold">On Hold</option>
              </select>
              <select className="bg-white border border-gray-300 text-[11px] rounded px-2 py-1.5" value={filters.priority} onChange={(e) => handleFilterChange('priority', e.target.value)}>
                <option value="">All Priorities</option>
                <option value="Urgent">Urgent</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
              <select className="bg-white border border-gray-300 text-[11px] rounded px-2 py-1.5" value={filters.linkingType} onChange={(e) => handleFilterChange('linkingType', e.target.value)}>
                <option value="">All Types</option>
                <option value="Auto Linking">Auto Linking</option>
                <option value="Rosso Linking">Rosso Linking</option>
                <option value="Hand Linking">Hand Linking</option>
              </select>
              <input type="text" className="bg-white border border-gray-300 text-[11px] rounded px-2 py-1.5 w-28" placeholder="Floor..." value={filters.floor} onChange={(e) => handleFilterChange('floor', e.target.value)} />
            </div>
          )}

          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mb-4 opacity-50"></div>
              <p className="text-[10px] text-gray-400 font-bold tracking-[0.2em] uppercase">Loading</p>
            </div>
          ) : orders.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center mb-4">
                <i className="ri-file-list-line text-xl text-gray-200"></i>
              </div>
              <h3 className="text-xs font-bold text-gray-400 mb-1">NO ORDERS FOUND</h3>
              <p className="text-[10px] text-gray-500">
                {hasActiveFilters ? 'Try adjusting filters or search' : 'No orders on Knitting floor'}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse border border-gray-300">
                <thead>
                  <tr className="bg-gray-50/30">
                    <th className="pl-[10px] pr-1 py-2.5 w-10 border border-gray-300">
                      <input type="checkbox" checked={selectAll} onChange={handleSelectAll} className="rounded border-gray-300 text-purple-600 focus:ring-0 h-3.5 w-3.5" />
                    </th>
                    <th className="px-1.5 py-2.5 text-left text-[11px] font-bold text-[#495057] uppercase tracking-wider border border-gray-300">Order</th>
                    <th className="px-1.5 py-2.5 text-left text-[11px] font-bold text-[#495057] uppercase tracking-wider border border-gray-300">Articles</th>
                    <th className="px-1.5 py-2.5 text-left text-[11px] font-bold text-[#495057] uppercase tracking-wider border border-gray-300">Status</th>
                    <th className="px-1.5 py-2.5 text-right pr-[10px] text-[11px] font-bold text-[#495057] uppercase tracking-wider border border-gray-300">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-gray-50/50 transition-colors group">
                      <td className="pl-[10px] pr-1 py-2.5 border border-gray-300">
                        <input type="checkbox" checked={selectedOrders.includes(order.id)} onChange={() => handleOrderSelect(order.id)} className="rounded border-gray-300 text-purple-600 focus:ring-0 h-3.5 w-3.5" />
                      </td>
                      <td className="px-1.5 py-2.5 border border-gray-300">
                        <div className="text-[12px] font-bold text-gray-900">{order.orderNumber || order.id}</div>
                        {order.orderNote && <span className="text-[10px] text-gray-500">({order.orderNote})</span>}
                        <div className="text-[10px] text-gray-500">{order.createdAt ? new Date(order.createdAt).toLocaleDateString() : (order.articles?.[0]?.createdAt ? new Date(order.articles[0].createdAt).toLocaleDateString() : 'N/A')}</div>
                      </td>
                      <td className="px-1.5 py-2.5 border border-gray-300">
                        <div className="text-[12px] font-medium text-gray-600">{order.articles.length} Article{order.articles.length !== 1 ? 's' : ''} · Qty {order.articles.reduce((s, a) => s + (a.plannedQuantity || 0), 0).toLocaleString()}</div>
                        {order.articles.some(a => a.floorQuantities?.knitting) && (
                          <div className="text-[10px] text-blue-600 mt-0.5">
                            R:{order.articles.reduce((s, a) => s + (a.floorQuantities?.knitting?.received || 0), 0)} Trf:{order.articles.reduce((s, a) => s + (a.floorQuantities?.knitting?.transferred || 0), 0)} Rem:{order.articles.reduce((s, a) => s + (a.floorQuantities?.knitting?.remaining || 0), 0)}
                          </div>
                        )}
                        {order.articles.some(a => a.floorQuantities?.knitting?.m4Quantity) && (
                          <div className="text-[10px] text-red-600">M4: {order.articles.reduce((s, a) => s + (a.floorQuantities?.knitting?.m4Quantity || 0), 0)}</div>
                        )}
                      </td>
                      <td className="px-1.5 py-2.5 border border-gray-300">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium ${getStatusBadge(order.status)}`}>{order.status}</span>
                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium ml-1 ${getPriorityBadge(order.priority)}`}>{order.priority}</span>
                      </td>
                      <td className="px-1.5 py-2.5 text-right pr-[10px] border border-gray-300">
                        <div className="flex items-center justify-end gap-1 opacity-80 group-hover:opacity-100">
                          <button className="w-7 h-7 flex items-center justify-center bg-blue-50 text-blue-400 border border-blue-100 rounded hover:bg-blue-100" onClick={() => handleViewOrder(order)} title="View"><i className="ri-eye-line text-xs"></i></button>
                          {/* <button className="w-7 h-7 flex items-center justify-center bg-emerald-50 text-emerald-400 border border-emerald-100 rounded hover:bg-emerald-100" onClick={() => handleUpdateOrder(order)} title="Update"><i className="ri-edit-line text-xs"></i></button> */}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {!isLoading && orders.length > 0 && (
            <div className="p-[10px] pt-4 flex flex-wrap items-center justify-between gap-4 border-t border-gray-300">
              <div className="text-[11px] font-medium text-[#495057]">
                Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, totalResults)} of {totalResults} entries
              </div>
              <div className="flex items-center gap-1">
                <button onClick={() => handlePageChange(currentPage - 1)} disabled={currentPage <= 1} className="px-3 py-1.5 text-[11px] font-bold text-gray-400 hover:text-gray-600 disabled:opacity-30">Prev</button>
                {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
                  const pageNum = totalPages <= 7 ? i + 1 : currentPage <= 4 ? i + 1 : currentPage >= totalPages - 3 ? totalPages - 6 + i : currentPage - 3 + i;
                  return (
                    <button key={pageNum} onClick={() => handlePageChange(pageNum)} className={`w-7 h-7 flex items-center justify-center text-[11px] font-bold rounded ${currentPage === pageNum ? 'bg-purple-600 text-white shadow-md' : 'text-gray-400 hover:bg-gray-50'}`}>{pageNum}</button>
                  );
                })}
                <button onClick={() => handlePageChange(currentPage + 1)} disabled={currentPage >= totalPages} className="px-3 py-1.5 text-[11px] font-bold text-gray-400 hover:text-gray-600 disabled:opacity-30">Next</button>
              </div>
            </div>
          )}
            </>
          )}
        </div>
      </div>

      {/* Right-side drawer: Update + View modals */}
      {(showUpdateModal || showViewModal) && selectedOrder && (
        <>
          <div className="fixed inset-0 bg-black/50 z-40" onClick={() => { closeUpdateModal(); closeViewModal(); }} aria-hidden />
          <div
            className="fixed inset-y-0 right-0 z-50 flex h-dvh max-h-dvh w-full min-h-0 max-w-4xl flex-col overflow-hidden bg-white shadow-2xl animate-slide-in-right"
            role="dialog"
            aria-modal="true"
            aria-label={showUpdateModal ? `Update order ${selectedOrder.orderNumber}` : `View order ${selectedOrder.orderNumber}`}
          >
            <div className="flex min-h-0 flex-1 flex-col overflow-y-auto overflow-x-hidden overscroll-contain p-4 touch-pan-y">
              {/* Update Order content */}
              {showUpdateModal && (
                <>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-gray-800">Update Order — {selectedOrder.orderNumber}</h3>
              <button onClick={closeUpdateModal} className="text-gray-400 hover:text-gray-600 p-1">
                <i className="ri-close-line text-lg"></i>
              </button>
            </div>

            {updateModalAssignment && (
              <div className="mb-3 flex flex-wrap items-center gap-x-6 gap-y-2 rounded border border-purple-200 bg-purple-50/90 px-3 py-2 text-[11px]">
                <div>
                  <span className="font-bold uppercase tracking-wide text-gray-500">Machine</span>
                  <div className="font-mono text-sm font-semibold text-purple-900">{machineLabelFromAssignment(updateModalAssignment)}</div>
                </div>
                <div>
                  <span className="font-bold uppercase tracking-wide text-gray-500">Active needle</span>
                  <div className="text-sm font-semibold text-gray-900">
                    {updateModalAssignment.activeNeedle?.trim() ? updateModalAssignment.activeNeedle : "—"}
                  </div>
                </div>
                <div>
                  <span className="font-bold uppercase tracking-wide text-gray-500">Cutoff (this needle)</span>
                  <div className="text-sm font-semibold text-gray-900">
                    {updateModalNeedleCutoff != null ? updateModalNeedleCutoff.toLocaleString() : "—"}
                  </div>
                </div>
              </div>
            )}

            {/* Order Summary */}
            <div className="grid grid-cols-2 gap-2 mb-3 p-2 bg-gray-50 rounded border border-gray-300">
              <div>
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wide">Priority</label>
                <div className="mt-0.5">
                  <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium ${getPriorityBadge(selectedOrder.priority)}`}>{selectedOrder.priority}</span>
                </div>
              </div>
              <div>
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wide">Status</label>
                <div className="mt-0.5">
                  <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium ${getStatusBadge(selectedOrder.status)}`}>{selectedOrder.status}</span>
                </div>
              </div>
            </div>

            {hasQuantityBufferViolation && (
              <div
                className="text-[11px] text-red-700 bg-red-50 border border-red-300 rounded px-3 py-2 mb-3"
                role="alert"
                aria-live="polite"
              >
                {quantityBufferViolations.map(({ articleNumber, check }) => (
                  <p key={articleNumber}>
                    <strong>{articleNumber}:</strong> Knit done exceeds planned + 15% buffer. Max allowed{" "}
                    {Math.round(check.maxAllowed).toLocaleString()} (planned{" "}
                    {check.plannedQuantity.toLocaleString()} + 15%).{" "}
                    {check.exceedsTransferBuffer && (
                      <>
                        Transfer would be {Math.round(check.projectedTransfer).toLocaleString()} (already{" "}
                        {check.currentTransferred.toLocaleString()} + {check.knitDoneIncrement.toLocaleString()}).
                      </>
                    )}{" "}
                    {check.exceedsCompletedBuffer && (
                      <>
                        Total knit done would be {Math.round(check.projectedCompleted).toLocaleString()}.
                      </>
                    )}
                  </p>
                ))}
              </div>
            )}

            {/* When from machine view, order can only be updated when first article is In Progress. */}
            {selectedOrder && updateModalAssignmentItems?.[0]?.status === OrderStatus.PENDING && (
              <p className="text-[11px] text-amber-700 bg-amber-50 border border-amber-200 rounded px-3 py-2 mb-3">
                Mark the article in progress to update the quantity or update the order.
              </p>
            )}
            {/* Main row 8 cols; second row = Remarks (full height) + Status / Yarn when from machine */}
            <div className="min-w-0 border border-gray-300 rounded">
              <div className="overflow-x-auto overscroll-x-contain">
                <table className="w-full min-w-[720px] border-collapse border border-gray-300 text-[10px] table-fixed">
                  <colgroup>
                    <col className="w-[16%]" />
                    <col className="w-[8%]" />
                    <col className="w-[8%]" />
                    <col className="w-[8%]" />
                    <col className="w-[8%]" />
                    <col className="w-[12%]" />
                    <col className="w-[8%]" />
                    <col className="w-[10%]" />
                  </colgroup>
                  <thead className="bg-gray-50/80">
                    <tr>
                      <th className="pl-1.5 pr-1 py-1 text-left text-[10px] font-bold text-[#495057] uppercase tracking-wider border border-gray-300 whitespace-nowrap">Article</th>
                      <th className="px-1 py-1 text-center text-[10px] font-bold text-[#495057] uppercase border border-gray-300">Planned</th>
                      <th className="px-1 py-1 text-center text-[10px] font-bold text-[#495057] uppercase border border-gray-300">Rcv</th>
                      <th className="px-1 py-1 text-center text-[10px] font-bold text-[#495057] uppercase border border-gray-300">Trf</th>
                      <th className="px-1 py-1 text-center text-[10px] font-bold text-[#495057] uppercase border border-gray-300">Rem</th>
                      <th className="px-1 py-1 text-center text-[10px] font-bold text-[#495057] uppercase border border-gray-300 bg-yellow-50">Knit Done *</th>
                      <th className="px-1 py-1 text-center text-[10px] font-bold text-[#495057] uppercase border border-gray-300 bg-red-50">M4</th>
                      <th className="px-1 py-1 text-center text-[10px] font-bold text-[#495057] uppercase border border-gray-300 bg-red-50">M4 +</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white">
                    {(() => {
                      const firstRemaining =
                        selectedOrder.articles[0]?.floorQuantities?.knitting?.remaining ?? 0;
                      /** Upcoming article: allow Ask for yarn when first row is In Progress and remaining &lt; needle cutoff. */
                      const canAskYarnForUpcoming =
                        Boolean(updateModalAssignment) &&
                        updateModalAssignmentItems?.[0]?.status === OrderStatus.IN_PROGRESS &&
                        updateModalNeedleCutoff != null &&
                        firstRemaining < (updateModalNeedleCutoff as number);
                      const upcomingYarnAskTitle = canAskYarnForUpcoming
                        ? undefined
                        : updateModalAssignmentItems?.[0]?.status !== OrderStatus.IN_PROGRESS
                          ? "Mark the first article In Progress first."
                          : updateModalNeedleCutoff == null
                            ? "Configure needle cutoff on the machine."
                            : `When remaining (${firstRemaining.toLocaleString()}) is below cutoff (${(updateModalNeedleCutoff as number).toLocaleString()}), you can request yarn for the upcoming article.`;
                      return selectedOrder.articles.map((article, idx) => {
                      const articleId = article.id || article._id;
                      if (!articleId) return null;
                      const assignmentItem = updateModalAssignmentItems?.[idx];
                      const hasStatusYarn = Boolean(updateModalAssignment && assignmentItem?.itemId);
                      const isReadOnly = updateModalReadOnlyFromIndex !== undefined && idx >= updateModalReadOnlyFromIndex;
                      const currentUpdateData = updateData[articleId] || { completedQuantity: 0, remarks: article.remarks || '', m4Quantity: 0 };
                      const currentM4FromArticle = article.floorQuantities?.knitting?.m4Quantity || 0;
                      const completedQty = article.floorQuantities?.knitting?.completed ?? 0;
                      const plannedQty = article.plannedQuantity || 0;
                      const receivedQty = article.floorQuantities?.knitting?.received || 0;
                      const transferredQty = article.floorQuantities?.knitting?.transferred || 0;
                      const remainingQty = article.floorQuantities?.knitting?.remaining || 0;
                      const knitDoneInput = currentUpdateData.completedQuantity || 0;
                      const quantityBufferCheck = checkKnittingQuantityBuffer(
                        plannedQty,
                        transferredQty,
                        completedQty,
                        knitDoneInput
                      );
                      const exceedsQuantityBuffer = quantityBufferCheck.exceedsBuffer;
                      const isOverproduction = quantityBufferCheck.projectedCompleted > plannedQty;
                      const isFirstReadOnly = isReadOnly && idx === updateModalReadOnlyFromIndex;
                      /** When opened from machine view, first article must be In Progress before editing quantity/remarks or updating order. */
                      const isLockedByPendingStatus = !isReadOnly && idx === 0 && (assignmentItem?.status ?? OrderStatus.PENDING) === OrderStatus.PENDING;
                      return (
                        <React.Fragment key={articleId}>
                          {/* Action buttons + Upcoming Article heading above first read-only article */}
                          {isFirstReadOnly && (
                            <tr>
                              <td colSpan={8} className="p-3 border border-gray-300 bg-gray-50 align-top">
                                <div className="flex justify-end gap-2 mb-3">
                                  <button type="button" onClick={closeUpdateModal} className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-gray-300 text-[#495057] text-[11px] font-bold rounded hover:bg-gray-50">Cancel</button>
                                  <button type="button" disabled={!hasUpdateDataChanges || hasQuantityBufferViolation || updateModalAssignmentItems?.[0]?.status === OrderStatus.PENDING} onClick={handleUpdateOrderClick} className="flex items-center gap-1.5 px-3 py-1.5 bg-purple-600 text-white text-[11px] font-bold rounded hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed">
                                    <i className="ri-save-line text-xs"></i> Update Order
                                  </button>
                                </div>
                                <h4 className="text-[11px] font-bold text-gray-600 uppercase tracking-wide border-b border-gray-300 pb-1.5">Upcoming Article</h4>
                              </td>
                            </tr>
                          )}
                          <tr className={isReadOnly ? "bg-gray-50/50" : "hover:bg-gray-50/50"}>
                            <td className="pl-1.5 pr-1 py-1 border border-gray-300 overflow-hidden">
                              <div className="text-[10px] font-bold text-gray-900 truncate" title={article.articleNumber}>{article.articleNumber || `Art ${idx + 1}`}</div>
                              <div className="text-[9px] text-gray-500">{article.linkingType || "N/A"}</div>
                              {article.knittingCode && (
                                <div className="text-[9px] text-gray-500 truncate" title={article.knittingCode}>Knitting: {article.knittingCode}</div>
                              )}
                              {isReadOnly && <span className="text-[8px] text-gray-400 uppercase">Upcoming</span>}
                            </td>
                            <td className="px-1 py-1 text-center text-[10px] text-gray-700 border border-gray-300">{plannedQty.toLocaleString()}</td>
                            <td className="px-1 py-1 text-center text-[10px] text-blue-600 font-medium border border-gray-300">{receivedQty.toLocaleString()}</td>
                            <td className="px-1 py-1 text-center text-[10px] text-green-600 font-medium border border-gray-300">{transferredQty.toLocaleString()}</td>
                            <td className="px-1 py-1 text-center text-[10px] text-orange-600 font-medium border border-gray-300">{remainingQty.toLocaleString()}</td>
                            <td className={`px-1 py-1 border border-gray-300 min-w-0 ${exceedsQuantityBuffer && !isReadOnly ? "bg-red-50" : "bg-yellow-50"}`}>
                              {isReadOnly ? (
                                <span className="text-[10px] text-gray-700">{completedQty.toLocaleString()}{isOverproduction ? ` (+${completedQty - plannedQty})` : ""}</span>
                              ) : (
                                <div className="flex flex-col gap-0.5">
                                  <NumericInput disabled={isLockedByPendingStatus} className={`py-0.5 text-[10px] h-5 border rounded focus:ring-1 w-full min-w-0 disabled:bg-gray-100 disabled:cursor-not-allowed ${exceedsQuantityBuffer ? "border-red-400 focus:border-red-500 focus:ring-red-300 bg-red-50/50" : "border-gray-300 focus:border-purple-500 focus:ring-purple-300"}`} value={currentUpdateData.completedQuantity} onChange={(v) => handleQuantityChange(articleId, v)} allowDecimals />
                                  {exceedsQuantityBuffer && (
                                    <div className="text-[9px] text-red-600 leading-tight">
                                      Max {Math.round(quantityBufferCheck.maxAllowed).toLocaleString()} total
                                    </div>
                                  )}
                                  {!exceedsQuantityBuffer && isOverproduction && knitDoneInput > 0 && (
                                    <div className="text-[9px] text-orange-600">+{Math.round(quantityBufferCheck.projectedCompleted - plannedQty)} over planned</div>
                                  )}
                                </div>
                              )}
                            </td>
                            <td className="px-1 py-1 text-center text-[10px] text-red-700 font-medium border border-gray-300 bg-red-50">{currentM4FromArticle.toLocaleString()}</td>
                            <td className="px-1 py-1 border border-gray-300 bg-red-50 min-w-0">
                              {isReadOnly ? (
                                <span className="text-[10px] text-gray-500">—</span>
                              ) : (
                                <NumericInput disabled={isLockedByPendingStatus} className="py-0.5 text-[10px] h-5 border border-red-300 rounded focus:border-red-400 w-full min-w-0 disabled:bg-gray-100 disabled:cursor-not-allowed" value={currentUpdateData.m4Quantity} onChange={(v) => handleM4QuantityChange(articleId, v)} placeholder="0" allowDecimals />
                              )}
                            </td>
                          </tr>
                          {/* Next row: Remarks (takes height) + Status / Yarn when from machine */}
                          <tr className={isReadOnly ? "bg-gray-50/50" : "bg-gray-50/30"}>
                            <td colSpan={8} className="p-2 border border-gray-300 align-top">
                              <div className="flex flex-wrap items-start gap-4">
                                <div className="flex-1 min-w-[200px]">
                                  <label className="block text-[10px] font-semibold text-gray-600 mb-1">Remarks</label>
                                  {isReadOnly ? (
                                    <div className="min-h-[56px] py-2 px-2 text-[11px] text-gray-700 bg-white border border-gray-300 rounded" title={article.remarks || ""}>
                                      {article.remarks || "—"}
                                    </div>
                                  ) : (
                                    <textarea
                                      disabled={isLockedByPendingStatus}
                                      className="w-full min-h-[56px] py-2 px-2 text-[11px] border border-gray-300 rounded focus:ring-1 focus:ring-purple-400 focus:border-purple-500 resize-y disabled:bg-gray-100 disabled:cursor-not-allowed"
                                      rows={3}
                                      placeholder="Add remarks..."
                                      value={currentUpdateData.remarks}
                                      onChange={(e) => handleRemarksChange(articleId, e.target.value)}
                                    />
                                  )}
                                  {(() => {
                                    const weightTransferred = article.floorQuantities?.knitting?.weight;
                                    if (weightTransferred == null) return null;
                                    return (
                                      <p className="text-[10px] text-gray-600 mt-1.5">
                                        Weight transferred: <span className="font-semibold">{typeof weightTransferred === 'number' ? weightTransferred.toLocaleString() : String(weightTransferred)}</span>
                                      </p>
                                    );
                                  })()}
                                </div>
                                {updateModalAssignment && updateModalAssignmentItems && !isReadOnly && (
                                  <div className="flex flex-wrap items-center gap-3 shrink-0">
                                    <div>
                                      <label className="block text-[10px] font-semibold text-gray-600 mb-1">Status</label>
                                      {hasStatusYarn ? (() => {
                                        const currentStatus = assignmentItem?.status ?? OrderStatus.PENDING;
                                        const isPending = currentStatus === OrderStatus.PENDING;
                                        const isInProgress = currentStatus === OrderStatus.IN_PROGRESS;
                                        const isDisabled = updatingStatusItemId === assignmentItem?.itemId;
                                        const yarnIssueCompleted = (assignmentItem?.yarnIssueStatus ?? "") === "Completed";
                                        const markInProgressDisabled = isDisabled || !yarnIssueCompleted;
                                        if (isPending) {
                                          return (
                                            <div className="space-y-1">

                                              <button
                                                type="button"
                                                onClick={() => handleModalItemStatusChange(assignmentItem!.itemId!, OrderStatus.IN_PROGRESS)}
                                                disabled={markInProgressDisabled}
                                                title={!yarnIssueCompleted ? "Complete yarn issue first" : undefined}
                                                className="px-3 py-1.5 text-[11px] font-bold rounded bg-purple-600 text-white hover:bg-purple-700 disabled:opacity-60 disabled:cursor-not-allowed"
                                              >
                                                Mark In Progress
                                              </button>
                                            </div>
                                          );
                                        }
                                        if (isInProgress) {
                                          const trfPlusM4 = transferredQty + currentM4FromArticle;
                                          const showCompleted = trfPlusM4 >= receivedQty;
                                          return (
                                            <div className="flex flex-wrap gap-1.5">
                                              {showCompleted && (
                                                <button
                                                  type="button"
                                                  onClick={() => openCompleteConfirmModal({
                                                    articleNumber: article.articleNumber || `Article ${idx + 1}`,
                                                    orderNumber: selectedOrder?.orderNumber ?? "",
                                                    transferredWeight: article.floorQuantities?.knitting?.weight ?? null,
                                                    m4Qty: currentM4FromArticle,
                                                    transferQty: transferredQty,
                                                    remainingQty: remainingQty,
                                                    receivedQty: receivedQty,
                                                    itemId: assignmentItem!.itemId!,
                                                  })}
                                                  disabled={isDisabled}
                                                  className="px-3 py-1.5 text-[11px] font-bold rounded bg-green-600 text-white hover:bg-green-700 disabled:opacity-60"
                                                >
                                                  Completed
                                                </button>
                                              )}
                                              {canSetOnHold && (
                                                <button
                                                  type="button"
                                                  onClick={() => handleModalItemStatusChange(assignmentItem!.itemId!, OrderStatus.ON_HOLD)}
                                                  disabled={isDisabled}
                                                  className="px-3 py-1.5 text-[11px] font-bold rounded bg-amber-500 text-white hover:bg-amber-600 disabled:opacity-60"
                                                  aria-label="Put assignment item on hold"
                                                >
                                                  On Hold
                                                </button>
                                              )}
                                              {canShortClose && (
                                                <button
                                                  type="button"
                                                  onClick={() =>
                                                    openShortCloseConfirmModal({
                                                      articleNumber: article.articleNumber || `Article ${idx + 1}`,
                                                      orderNumber: selectedOrder?.orderNumber ?? "",
                                                      transferQty: transferredQty,
                                                      remainingQty,
                                                      receivedQty,
                                                      itemId: assignmentItem!.itemId!,
                                                    })
                                                  }
                                                  disabled={isDisabled}
                                                  className="px-3 py-1.5 text-[11px] font-bold rounded bg-orange-600 text-white hover:bg-orange-700 disabled:opacity-60"
                                                  aria-label="Short close assignment item and queue remaining yarn for return"
                                                >
                                                  Short Close
                                                </button>
                                              )}
                                            </div>
                                          );
                                        }
                                        return (
                                          <span className="text-[11px] font-medium text-gray-600 py-1.5 block">{currentStatus}</span>
                                        );
                                      })() : (
                                        <span className="text-[11px] text-gray-400 py-1.5 block">—</span>
                                      )}
                                    </div>
                                    <div>
                                      <label className="block text-[10px] font-semibold text-gray-600 mb-1">Yarn issue</label>
                                      {hasStatusYarn ? (() => {
                                        const yarnStatus = assignmentItem?.yarnIssueStatus ? String(assignmentItem.yarnIssueStatus) : "";
                                        const isInProgressOrCompleted = yarnStatus === "In Progress" || yarnStatus === "Completed";
                                        if (isInProgressOrCompleted) {
                                          return (
                                            <button
                                              type="button"
                                              disabled
                                              className="px-3 py-1.5 text-[11px] font-bold rounded bg-green-600 text-white cursor-not-allowed opacity-90"
                                            >
                                              {yarnStatus}
                                            </button>
                                          );
                                        }
                                        if (idx <= 1) {
                                          return (
                                            <button
                                              type="button"
                                              onClick={() => handleModalAskForYarn(assignmentItem!.itemId!)}
                                              disabled={updatingYarnItemId === assignmentItem?.itemId}
                                              className="px-3 py-1.5 text-[11px] font-bold rounded bg-purple-600 text-white hover:bg-purple-700 disabled:opacity-60"
                                            >
                                              Ask for yarn
                                            </button>
                                          );
                                        }
                                        return (
                                          <span className="text-[11px] text-gray-500 py-1.5 block">{yarnStatus || "Not Started"}</span>
                                        );
                                      })() : (
                                        <span className="text-[11px] text-gray-400 py-1.5 block">—</span>
                                      )}
                                    </div>
                                  </div>
                                )}
                                {updateModalAssignment && updateModalAssignmentItems && isReadOnly && idx === updateModalReadOnlyFromIndex && (
                                  <div className="flex flex-wrap items-center gap-3 shrink-0">
                                    <div>
                                      <label className="block text-[10px] font-semibold text-gray-600 mb-1">Yarn issue</label>
                                      {hasStatusYarn ? (() => {
                                        const yarnStatus = assignmentItem?.yarnIssueStatus ? String(assignmentItem.yarnIssueStatus) : "";
                                        const isInProgressOrCompleted = yarnStatus === "In Progress" || yarnStatus === "Completed";
                                        if (isInProgressOrCompleted) {
                                          return (
                                            <button
                                              type="button"
                                              disabled
                                              className="px-3 py-1.5 text-[11px] font-bold rounded bg-green-600 text-white cursor-not-allowed opacity-90"
                                            >
                                              {yarnStatus}
                                            </button>
                                          );
                                        }
                                        const askDisabled = !canAskYarnForUpcoming || updatingYarnItemId === assignmentItem?.itemId;
                                        return (
                                          <button
                                            type="button"
                                            onClick={() => handleModalAskForYarn(assignmentItem!.itemId!)}
                                            disabled={askDisabled}
                                            title={askDisabled ? upcomingYarnAskTitle : undefined}
                                            className="px-3 py-1.5 text-[11px] font-bold rounded bg-purple-600 text-white hover:bg-purple-700 disabled:opacity-60 disabled:cursor-not-allowed"
                                          >
                                            Ask for yarn
                                          </button>
                                        );
                                      })() : (
                                        <span className="text-[11px] text-gray-400 py-1.5 block">—</span>
                                      )}
                                    </div>
                                  </div>
                                )}
                              </div>
                            </td>
                          </tr>
                        </React.Fragment>
                      );
                    });
                    })()}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Always show actions at bottom */}
            <div className="flex justify-end gap-2 mt-4 pt-3 border-t border-gray-300">
              <button type="button" onClick={closeUpdateModal} className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-gray-300 text-[#495057] text-[11px] font-bold rounded hover:bg-gray-50">Cancel</button>
              <button type="button" disabled={!hasUpdateDataChanges || hasQuantityBufferViolation || updateModalAssignmentItems?.[0]?.status === OrderStatus.PENDING} onClick={handleUpdateOrderClick} className="flex items-center gap-1.5 px-3 py-1.5 bg-purple-600 text-white text-[11px] font-bold rounded hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed">
                <i className="ri-save-line text-xs"></i> Update Order
              </button>
            </div>

            {/* Complete confirmation modal – show article summary, then mark Completed and close drawer on Yes */}
            {showM4ConfirmModal && pendingM4OnlyEntries.length > 0 && (
              <div
                className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/40"
                onClick={() => {
                  if (!m4ConfirmSubmitting) setShowM4ConfirmModal(false);
                }}
                aria-hidden
              >
                <div
                  className="bg-white rounded-lg shadow-xl border border-gray-300 w-full max-w-sm p-4 flex flex-col gap-3"
                  onClick={(e) => e.stopPropagation()}
                  role="dialog"
                  aria-labelledby="m4-confirm-title"
                  aria-modal="true"
                >
                  <h4 id="m4-confirm-title" className="text-[13px] font-bold text-gray-800 border-b border-gray-200 pb-2">
                    Confirm M4 defect quantity
                  </h4>
                  <p className="text-[11px] text-gray-600">
                    No knit done quantity entered. Only M4 will be saved — no container or transfer.
                  </p>
                  <div className="flex flex-col gap-2">
                    {pendingM4OnlyEntries.map((entry) => (
                      <div
                        key={entry.articleId}
                        className="rounded border border-red-200 bg-red-50/50 px-3 py-2 grid grid-cols-2 gap-x-3 gap-y-1 text-[11px]"
                      >
                        <span className="text-gray-500">Article</span>
                        <span className="font-medium text-gray-900">{entry.articleNumber}</span>
                        <span className="text-gray-500">M4 + (enter)</span>
                        <span className="font-bold text-red-700">{entry.m4Increment.toLocaleString()}</span>
                        <span className="text-gray-500">New M4 total</span>
                        <span className="font-medium text-gray-900">{entry.newTotalM4.toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setShowM4ConfirmModal(false)}
                      disabled={m4ConfirmSubmitting}
                      className="px-3 py-1.5 text-[11px] font-bold text-gray-600 border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleM4OnlySubmit}
                      disabled={m4ConfirmSubmitting}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-red-600 text-white text-[11px] font-bold rounded hover:bg-red-700 disabled:opacity-50"
                      aria-label="Confirm and save M4 quantity"
                    >
                      {m4ConfirmSubmitting ? (
                        <>
                          <span className="animate-spin rounded-full h-3 w-3 border-2 border-white border-t-transparent" />
                          Saving…
                        </>
                      ) : (
                        'Confirm'
                      )}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {showCompleteConfirmModal && completeConfirmData && (
              <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/40" onClick={() => { if (!completingStatus) { setShowCompleteConfirmModal(false); setCompleteConfirmData(null); } }} aria-hidden>
                <div className="bg-white rounded-lg shadow-xl border border-gray-300 w-full max-w-sm p-4 flex flex-col gap-3" onClick={(e) => e.stopPropagation()}>
                  <h4 className="text-[13px] font-bold text-gray-800 border-b border-gray-200 pb-2">Complete article</h4>
                  <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-[11px]">
                    <span className="text-gray-500">Article number</span>
                    <span className="font-medium text-gray-900">{completeConfirmData.articleNumber}</span>
                    <span className="text-gray-500">Transferred weight</span>
                    <span className="font-medium text-gray-900">{completeConfirmData.transferredWeight != null ? String(completeConfirmData.transferredWeight) : "—"}</span>
                    <span className="text-gray-500">M4 quantity</span>
                    <span className="font-medium text-gray-900">{completeConfirmData.m4Qty.toLocaleString()}</span>
                    <span className="text-gray-500">Transfer quantity</span>
                    <span className="font-medium text-gray-900">{completeConfirmData.transferQty.toLocaleString()}</span>
                    <span className="text-gray-500">Remaining quantity</span>
                    <span className="font-medium text-gray-900">{completeConfirmData.remainingQty.toLocaleString()}</span>
                    <span className="text-gray-500">Received quantity</span>
                    <span className="font-medium text-gray-900">{completeConfirmData.receivedQty.toLocaleString()}</span>
                  </div>
                  <p className="text-[12px] text-gray-700 pt-1">
                    Do you really want to complete this article for order <strong>{completeConfirmData.orderNumber}</strong>?
                  </p>
                  <div className="flex justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => { setShowCompleteConfirmModal(false); setCompleteConfirmData(null); }}
                      disabled={completingStatus}
                      className="px-3 py-1.5 text-[11px] font-bold text-gray-600 border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50"
                    >
                      No
                    </button>
                    <button
                      type="button"
                      onClick={handleCompleteConfirmYes}
                      disabled={completingStatus}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-green-600 text-white text-[11px] font-bold rounded hover:bg-green-700 disabled:opacity-50"
                    >
                      {completingStatus ? (
                        <>
                          <span className="animate-spin rounded-full h-3 w-3 border-2 border-white border-t-transparent" />
                          Completing…
                        </>
                      ) : (
                        "Yes, mark Completed"
                      )}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {showShortCloseConfirmModal && shortCloseConfirmData && (
              <div
                className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/40"
                onClick={() => {
                  if (!shortClosingStatus) {
                    setShowShortCloseConfirmModal(false);
                    setShortCloseConfirmData(null);
                  }
                }}
                aria-hidden
              >
                <div
                  className="bg-white rounded-lg shadow-xl border border-gray-300 w-full max-w-sm p-4 flex flex-col gap-3"
                  onClick={(e) => e.stopPropagation()}
                  role="dialog"
                  aria-labelledby="short-close-confirm-title"
                >
                  <h4 id="short-close-confirm-title" className="text-[13px] font-bold text-gray-800 border-b border-gray-200 pb-2">
                    Short close article
                  </h4>
                  <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-[11px]">
                    <span className="text-gray-500">Article number</span>
                    <span className="font-medium text-gray-900">{shortCloseConfirmData.articleNumber}</span>
                    <span className="text-gray-500">Transfer quantity</span>
                    <span className="font-medium text-gray-900">{shortCloseConfirmData.transferQty.toLocaleString()}</span>
                    <span className="text-gray-500">Remaining quantity</span>
                    <span className="font-medium text-gray-900">{shortCloseConfirmData.remainingQty.toLocaleString()}</span>
                    <span className="text-gray-500">Received quantity</span>
                    <span className="font-medium text-gray-900">{shortCloseConfirmData.receivedQty.toLocaleString()}</span>
                  </div>
                  <p className="text-[12px] text-gray-700 pt-1">
                    This stops knitting for order <strong>{shortCloseConfirmData.orderNumber}</strong>. No more quantity can be
                    produced on this machine. Remaining yarn will be queued for yarn return.
                  </p>
                  <div className="flex justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setShowShortCloseConfirmModal(false);
                        setShortCloseConfirmData(null);
                      }}
                      disabled={shortClosingStatus}
                      className="px-3 py-1.5 text-[11px] font-bold text-gray-600 border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleShortCloseConfirmYes}
                      disabled={shortClosingStatus}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-orange-600 text-white text-[11px] font-bold rounded hover:bg-orange-700 disabled:opacity-50"
                    >
                      {shortClosingStatus ? (
                        <>
                          <span className="animate-spin rounded-full h-3 w-3 border-2 border-white border-t-transparent" />
                          Short closing…
                        </>
                      ) : (
                        "Yes, short close"
                      )}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Weight capture modal – shown when user clicks Update Order; then container modal then update API */}
            {showWeightModal && (
              <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/40" onClick={() => setShowWeightModal(false)} aria-hidden>
                <div className="bg-white rounded-lg shadow-xl border border-gray-300 w-full max-w-sm p-4 flex flex-col gap-3" onClick={(e) => e.stopPropagation()}>
                  <p className="text-[12px] text-gray-700">
                    Put article quantity on weight scale to capture weight.
                  </p>
                  <KnitDoneQuantityReminder entries={pendingKnitDoneEntries} />
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-600 mb-1">Weight</label>
                    <div className="flex gap-2">
                      <input
                        type="number"
                        min={0}
                        step="any"
                        placeholder="Enter weight"
                        value={weightInput}
                        onChange={(e) => setWeightInput(e.target.value)}
                        className="flex-1 border border-gray-300 rounded px-3 py-2 text-[12px] focus:ring-1 focus:ring-purple-300 focus:border-purple-500"
                      />
                      <button
                        type="button"
                        disabled={fetchingWeight}
                        onClick={async () => {
                          setFetchingWeight(true);
                          try {
                            const w = await fetchWeightLatest('knitting');
                            if (w != null && w > 0) {
                              const truncated = Math.trunc(w * 1000) / 1000;
                              setWeightInput(truncated.toFixed(3));
                              toast.success(`Weight from scale: ${truncated.toFixed(3)} kg`);
                            } else {
                              toast.error('Could not get weight from scale.');
                            }
                          } finally {
                            setFetchingWeight(false);
                          }
                        }}
                        className="px-3 py-2 text-[11px] font-bold rounded border border-purple-300 text-purple-700 bg-purple-50 hover:bg-purple-100 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                        title="Get weight from connected scale"
                      >
                        {fetchingWeight ? (
                          <span className="flex items-center gap-1">
                            <span className="animate-spin rounded-full h-3 w-3 border-2 border-purple-500 border-t-transparent" />
                            Reading…
                          </span>
                        ) : (
                          <span className="flex items-center gap-1">
                            <i className="ri-scales-line text-xs"></i> From scale
                          </span>
                        )}
                      </button>
                    </div>
                  </div>
                  <div className="flex justify-end gap-2 pt-1">
                    <button type="button" onClick={() => { setShowWeightModal(false); setWeightInput(''); }} className="px-3 py-1.5 text-[11px] font-bold text-gray-600 border border-gray-300 rounded hover:bg-gray-50">
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const w = weightInput.trim() ? parseFloat(weightInput) : undefined;
                        setShowWeightModal(false);
                        setWeightInput('');
                        setPendingWeightForContainer(w);
                        if (selectedOrder?.articles?.length) {
                          const first = selectedOrder.articles[0];
                          const firstId = first.id || first._id || '';
                          setContainerArticleId(firstId);
                          setContainerQuantity(updateData[firstId]?.completedQuantity ?? 0);
                          const rawLinking = first?.linkingType ?? '';
                          const linkingType: LinkingType =
                            /auto/i.test(String(rawLinking)) ? 'Auto Linking' :
                            /rosso/i.test(String(rawLinking)) ? 'Rosso Linking' :
                            'Hand Linking';
                          const nextFloor = getNextFloor('Knitting' as FloorType, linkingType) ?? 'Linking';
                          setContainerNextFloor(nextFloor);
                        } else {
                          setContainerNextFloor('Linking');
                        }
                        setShowContainerModal(true);
                      }}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-purple-600 text-white text-[11px] font-bold rounded hover:bg-purple-700"
                    >
                      <i className="ri-save-line text-xs"></i> Next
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Container modal – after weight: barcode, article, next floor; then PATCH container and submit order update */}
            {showContainerModal && selectedOrder && (
              <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/40" onClick={() => { setShowContainerModal(false); setPendingWeightForContainer(undefined); setContainerCheckStatus('idle'); setContainerFetched(null); setContainerQuantity(0); }} aria-hidden>
                <div className="bg-white rounded-lg shadow-xl border border-gray-300 w-full max-w-sm p-4 flex flex-col gap-3" onClick={(e) => e.stopPropagation()}>
                  <h4 className="text-[13px] font-bold text-gray-800 border-b border-gray-200 pb-2">Container & transfer floor</h4>
                  <KnitDoneQuantityReminder entries={pendingKnitDoneEntries} />
                  <p className="text-[11px] text-gray-600">Enter or scan container barcode. We will check if it is free before allowing update.</p>
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-600 mb-1">Container barcode</label>
                    <input
                      type="text"
                      placeholder="Scan or enter barcode"
                      value={containerBarcode}
                      onChange={(e) => setContainerBarcode(e.target.value)}
                      className="w-full border border-gray-300 rounded px-3 py-2 text-[12px] focus:ring-1 focus:ring-purple-300 focus:border-purple-500"
                    />
                    {containerCheckStatus === 'loading' && (
                      <p className="text-[11px] text-gray-500 mt-1 flex items-center gap-1"><span className="animate-spin rounded-full h-3 w-3 border-2 border-gray-400 border-t-transparent" /> Checking container...</p>
                    )}
                    {containerCheckStatus === 'not-found' && (
                      <p className="text-[11px] text-red-600 mt-1">Container not found for this barcode.</p>
                    )}
                    {containerCheckStatus === 'already-filled' && (
                      <p className="text-[11px] text-amber-700 bg-amber-50 border border-amber-200 rounded px-2 py-1.5 mt-1">
                        This container is not empty. It is assigned to <strong>{containerFetched?.activeFloor ?? 'unknown'}</strong>
                        {containerFetched?.activeItems?.length
                          ? ` with ${containerFetched.activeItems.length} item(s)`
                          : ''}
                        . Use another container.
                      </p>
                    )}
                    {containerCheckStatus === 'ok' && (
                      <p className="text-[11px] text-green-600 mt-1">
                        {containerFetched?.activeItems?.length
                          ? `Container has items for ${containerFetched.activeFloor ?? 'this floor'}. You can add another article.`
                          : 'Container is available. Select floor below.'}
                      </p>
                    )}
                  </div>
                  <div className={containerCheckStatus !== 'ok' ? 'opacity-60 pointer-events-none' : ''}>
                    <label className="block text-[11px] font-semibold text-gray-600 mb-1">Article</label>
                    <input
                      type="text"
                      readOnly
                      value={selectedOrder.articles.find((a) => a._id === containerArticleId || a.id === containerArticleId)?.articleNumber ?? (selectedOrder.articles[0]?.articleNumber ?? '—')}
                      className="w-full border border-gray-300 rounded px-3 py-2 text-[12px] bg-gray-100 text-gray-700 cursor-not-allowed"
                    />
                  </div>
                  <div className={containerCheckStatus !== 'ok' ? 'opacity-60 pointer-events-none' : ''}>
                    <label className="block text-[11px] font-semibold text-gray-600 mb-1">Quantity</label>
                    <NumericInput
                      className="w-full border border-gray-300 rounded px-3 py-2 text-[12px] focus:ring-1 focus:ring-purple-300 focus:border-purple-500"
                      placeholder="From knitting done"
                      value={containerQuantity}
                      onChange={setContainerQuantity}
                      allowDecimals
                      aria-label="Container transfer quantity"
                    />
                    <p className="text-[10px] text-gray-500 mt-0.5">Pre-filled from knitting done (editable)</p>
                  </div>
                  <div className={containerCheckStatus !== 'ok' ? 'opacity-60 pointer-events-none' : ''}>
                    <label className="block text-[11px] font-semibold text-gray-600 mb-1">Next floor (from article process)</label>
                    <input
                      type="text"
                      readOnly
                      value={containerNextFloor || '—'}
                      className="w-full border border-gray-300 rounded px-3 py-2 text-[12px] bg-gray-100 text-gray-700 cursor-not-allowed"
                    />
                    <p className="text-[10px] text-gray-500 mt-0.5">Set automatically from article process flow</p>
                  </div>
                  <div className="rounded border border-gray-200 bg-gray-50 px-2 py-1.5 text-[10px] text-gray-700">
                    <span className="font-semibold text-gray-800">Label printer (QZ Tray): </span>
                    {!qzStatus.scriptLoaded ? (
                      <span>Loading QZ script…</span>
                    ) : qzStatus.connected && qzStatus.printer ? (
                      <span className="text-green-800">Connected — {qzStatus.printer.name}</span>
                    ) : qzStatus.connected ? (
                      <span className="text-amber-800">Connected but no default printer — set one in OS settings, then refresh QZ status in the header.</span>
                    ) : (
                      <span className="text-amber-800">
                        Not connected — open the QZ Tray app, then use <strong>QZ Tray</strong> in the page header (same as yarn receive).
                      </span>
                    )}
                  </div>
                  <div className="flex justify-end gap-2 pt-1 flex-wrap">
                    <button
                      type="button"
                      onClick={handleTestKnittingContainerLabelPrint}
                      disabled={!containerArticleId}
                      className="flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-bold text-purple-700 border border-purple-300 rounded hover:bg-purple-50 disabled:opacity-50 disabled:cursor-not-allowed"
                      title="Browser preview — QR = order + article ids, text = article number"
                    >
                      <i className="ri-window-line text-xs" />
                      Test print
                    </button>
                    <button
                      type="button"
                      onClick={handlePrintKnittingContainerLabel}
                      disabled={
                        !containerArticleId ||
                        containerLabelPrinting ||
                        !qzStatus.scriptLoaded ||
                        !qzStatus.connected ||
                        !qzStatus.printer
                      }
                      className="flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-bold text-gray-700 border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                      title={
                        containerLabelPrinting
                          ? "Printing…"
                          : !qzStatus.scriptLoaded
                            ? "Loading QZ Tray…"
                            : !qzStatus.connected
                              ? "Connect QZ Tray from the header first"
                              : !qzStatus.printer
                                ? "No default printer"
                                : "QZ Tray: 50×70mm — QR = order + article ids, text = article number"
                      }
                    >
                      <i className="ri-printer-line text-xs" />
                      Print label
                    </button>
                    <button
                      type="button"
                      onClick={() => { setShowContainerModal(false); setPendingWeightForContainer(undefined); setContainerCheckStatus('idle'); setContainerFetched(null); setContainerQuantity(0); }}
                      className="px-3 py-1.5 text-[11px] font-bold text-gray-600 border border-gray-300 rounded hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      disabled={containerCheckStatus !== 'ok' || !containerBarcode.trim() || !containerArticleId || !containerNextFloor.trim() || containerSubmitting}
                      onClick={async () => {
                        const barcode = containerBarcode.trim();
                        const articleId = containerArticleId;
                        const floor = containerNextFloor.trim();
                        if (!barcode || !articleId || !floor) return;
                        const article = selectedOrder?.articles?.find((a) => a._id === articleId || a.id === articleId);
                        const activeArticleMongoId = article?._id ?? articleId;
                        const qty = containerQuantity > 0
                          ? containerQuantity
                          : (updateData[articleId]?.completedQuantity ?? 0);
                        if (!Number.isFinite(qty) || qty < 0) {
                          toast.error('Please enter a valid quantity (0 or greater)');
                          return;
                        }
                        const halfStepError = getHalfStepQuantityError(qty, 'Container quantity');
                        if (halfStepError) {
                          toast.error(halfStepError);
                          return;
                        }
                        const bufferCheck = checkKnittingQuantityBuffer(
                          article?.plannedQuantity || 0,
                          article?.floorQuantities?.knitting?.transferred || 0,
                          article?.floorQuantities?.knitting?.completed ?? 0,
                          qty
                        );
                        if (bufferCheck.exceedsBuffer) {
                          toast.error(
                            `Quantity exceeds planned + 15% buffer (max ${Math.round(bufferCheck.maxAllowed).toLocaleString()} total transfer/knit done).`
                          );
                          return;
                        }
                        setContainerSubmitting(true);
                        try {
                          const w = pendingWeightForContainer;
                          const progressOk = await handleUpdateSubmit(w, { deferClose: true, persist: false });
                          if (!progressOk) {
                            return;
                          }
                          const userId = String(user?.id ?? user?._id ?? "");
                          if (!userId || !selectedOrder) {
                            toast.error("User session required to update order.");
                            return;
                          }
                          const readOnlyFrom = updateModalReadOnlyFromIndex ?? selectedOrder.articles.length;
                          const machineIdFromModal = updateModalAssignment
                            ? machineIdFromAssignmentMachine(updateModalAssignment.machine)
                            : null;
                          const articlesPayload: TransferAndStageArticleUpdate[] = [];
                          let weightApplied = false;
                          for (let idx = 0; idx < readOnlyFrom; idx++) {
                            const rowArticle = selectedOrder.articles[idx];
                            const rowId = rowArticle?.id || rowArticle?._id;
                            if (!rowId) continue;
                            const update = updateData[rowId];
                            if (!update) continue;
                            const knitInc = update.completedQuantity ?? 0;
                            const m4Inc = update.m4Quantity ?? 0;
                            if (knitInc <= 0 && m4Inc <= 0) continue;
                            const currentM4Quantity = rowArticle.floorQuantities?.knitting?.m4Quantity || 0;
                            const previousWeight = rowArticle.floorQuantities?.knitting?.weight ?? 0;
                            const userEnteredWeight =
                              !weightApplied && w != null && !Number.isNaN(w) ? w : 0;
                            if (userEnteredWeight > 0) weightApplied = true;
                            articlesPayload.push({
                              articleId: String(rowArticle._id || rowArticle.id),
                              completedQuantity: update.completedQuantity,
                              remarks: update.remarks,
                              m4Quantity: currentM4Quantity + (update.m4Quantity ?? 0),
                              weight: previousWeight + userEnteredWeight,
                              userId,
                              floorSupervisorId: userId,
                              ...(machineIdFromModal ? { machineId: machineIdFromModal } : {}),
                            });
                          }
                          const bagHasItems = Boolean(containerFetched?.activeItems?.length);
                          await submitFloorTransferAndStage({
                            floor: "Knitting",
                            orderId: selectedOrder.id,
                            articles: articlesPayload,
                            barcode,
                            activeFloor: floor,
                            newRows: [{ article: activeArticleMongoId, quantity: qty }],
                            ...(bagHasItems
                              ? { addItem: { article: activeArticleMongoId, quantity: qty } }
                              : { replace: true }),
                          });
                          toast.success("Order updated and container staged");
                          closeUpdateModal();
                          if (activeTab === 'orders') void loadOrders();
                          else if (activeTab === 'article-view') void loadArticleViewOrders();
                          setMachineViewRefreshTrigger((prev) => prev + 1);
                        } catch (err) {
                          toastTransferAndStageError(err);
                        } finally {
                          setContainerSubmitting(false);
                        }
                      }}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-purple-600 text-white text-[11px] font-bold rounded hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {containerSubmitting ? <span className="animate-spin rounded-full h-3 w-3 border-2 border-white border-t-transparent" /> : <i className="ri-save-line text-xs" />}
                      Update & submit order
                    </button>
                  </div>
                </div>
              </div>
            )}
                </>
              )}

              {/* View Order content */}
              {showViewModal && (
                <>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-gray-800">View Order — {selectedOrder.orderNumber}</h3>
              <button onClick={closeViewModal} className="text-gray-400 hover:text-gray-600 p-1">
                <i className="ri-close-line text-lg"></i>
              </button>
            </div>

            {/* Order Summary */}
            <div className="grid grid-cols-2 gap-2 mb-3 p-2 bg-gray-50 rounded border border-gray-300">
              <div>
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wide">Priority</label>
                <div className="mt-0.5">
                  <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium ${getPriorityBadge(selectedOrder.priority)}`}>{selectedOrder.priority}</span>
                </div>
              </div>
              <div>
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wide">Status</label>
                <div className="mt-0.5">
                  <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium ${getStatusBadge(selectedOrder.status)}`}>{selectedOrder.status}</span>
                </div>
              </div>
            </div>

            {/* Articles View with Table */}
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <h4 className="text-[11px] font-bold text-gray-800 uppercase tracking-wide">Article Details</h4>
                <button
                  onClick={() => setShowLogsSection(!showLogsSection)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-bold rounded border ${showLogsSection ? 'bg-purple-600 text-white border-purple-600' : 'bg-white border-gray-300 text-[#495057] hover:bg-gray-50'}`}
                >
                  <i className="ri-file-list-line text-xs"></i> {showLogsSection ? 'Hide Logs' : 'Logs'}
                </button>
              </div>

              <div className="border border-gray-300 rounded overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse border border-gray-300">
                    <thead className="bg-gray-50/80">
                      <tr>
                        <th className="pl-2 pr-1 py-2 text-left text-[11px] font-bold text-[#495057] uppercase tracking-wider border border-gray-300">Article</th>
                        <th className="px-1.5 py-2 text-center text-[11px] font-bold text-[#495057] uppercase tracking-wider border border-gray-300">Planned</th>
                        <th className="px-1.5 py-2 text-center text-[11px] font-bold text-[#495057] uppercase tracking-wider border border-gray-300">Received</th>
                        <th className="px-1.5 py-2 text-center text-[11px] font-bold text-[#495057] uppercase tracking-wider border border-gray-300">Completed</th>
                        <th className="px-1.5 py-2 text-center text-[11px] font-bold text-[#495057] uppercase tracking-wider border border-gray-300">Transferred</th>
                        <th className="px-1.5 py-2 text-center text-[11px] font-bold text-[#495057] uppercase tracking-wider border border-gray-300">Remaining</th>
                        <th className="px-1.5 py-2 text-center text-[11px] font-bold text-[#495057] uppercase tracking-wider border border-gray-300 bg-red-50">M4</th>
                        <th className="px-1.5 py-2 text-center text-[11px] font-bold text-[#495057] uppercase tracking-wider border border-gray-300">Progress</th>
                        <th className="px-1.5 py-2 text-center text-[11px] font-bold text-[#495057] uppercase tracking-wider border border-gray-300">Remarks</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white">
                      {selectedOrder.articles.map((article, idx) => {
                        const plannedQty = article.plannedQuantity || 0;
                        const receivedQty = article.floorQuantities?.knitting?.received || 0;
                        const completedQty = article.floorQuantities?.knitting?.completed || 0;
                        const transferredQty = article.floorQuantities?.knitting?.transferred || 0;
                        const remainingQty = article.floorQuantities?.knitting?.remaining || 0;
                        const m4Qty = article.floorQuantities?.knitting?.m4Quantity || 0;
                        const progress = receivedQty > 0 ? Math.round((transferredQty / receivedQty) * 100) : 0;
                        const isOverproduction = completedQty > plannedQty;
                        return (
                          <tr key={article.id || article._id} className="hover:bg-gray-50/50">
                            <td className="pl-2 pr-1 py-2 border border-gray-300">
                              <div className="text-[12px] font-bold text-gray-900">{article.articleNumber || `Article ${idx + 1}`}</div>
                              <div className="text-[10px] text-gray-500">{article.linkingType || 'N/A'}</div>
                              {article.priority && <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium mt-0.5 ${getPriorityBadge(article.priority)}`}>{article.priority}</span>}
                            </td>
                            <td className="px-1.5 py-2 text-center text-[12px] text-gray-700 border border-gray-300">{plannedQty.toLocaleString()}</td>
                            <td className="px-1.5 py-2 text-center text-[12px] text-blue-600 font-medium border border-gray-300">{receivedQty.toLocaleString()}</td>
                            <td className="px-1.5 py-2 text-center border border-gray-300">
                              <div className="text-[12px] text-green-600 font-medium">{completedQty.toLocaleString()}</div>
                              {isOverproduction && <div className="text-[10px] text-orange-600">+{completedQty - plannedQty}</div>}
                            </td>
                            <td className="px-1.5 py-2 text-center text-[12px] text-green-600 font-medium border border-gray-300">{transferredQty.toLocaleString()}</td>
                            <td className="px-1.5 py-2 text-center text-[12px] text-orange-600 font-medium border border-gray-300">{remainingQty.toLocaleString()}</td>
                            <td className="px-1.5 py-2 text-center border border-gray-300 bg-red-50">{m4Qty > 0 ? <span className="text-[12px] text-red-600 font-medium">{m4Qty.toLocaleString()}</span> : <span className="text-gray-400">—</span>}</td>
                            <td className="px-1.5 py-2 text-center text-[12px] font-medium border border-gray-300">{progress}%</td>
                            <td className="px-1.5 py-2 text-[12px] border border-gray-300">{article.remarks ? <span className="max-w-xs truncate block" title={article.remarks}>{article.remarks}</span> : <span className="text-gray-400">—</span>}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {showLogsSection && (
                <div className="border border-gray-300 rounded p-3 bg-gray-50/50">
                  <div className="flex flex-wrap justify-between items-center gap-2 mb-3">
                    <h5 className="text-[11px] font-bold text-gray-800 uppercase tracking-wide">Article Logs {articleLogs.length > 0 && `(${articleLogs.length})`}</h5>
                    <div className="flex items-center gap-2">
                      <label className="text-[10px] font-medium text-gray-600">Article:</label>
                      <select className="bg-white border border-gray-300 text-[11px] rounded px-2 py-1.5 w-40" value={selectedLogArticleId} onChange={(e) => handleLogsArticleSelect(e.target.value)}>
                        <option value="">Choose...</option>
                        {selectedOrder.articles.map((article) => {
                          const articleId = article._id || article.id;
                          const receivedQty = article.floorQuantities?.knitting?.received || 0;
                          return <option key={articleId} value={articleId}>{article.articleNumber || `Article ${articleId}`} (R:{receivedQty})</option>;
                        })}
                      </select>
                    </div>
                  </div>
                  {logsLoading ? (
                    <div className="flex flex-col items-center justify-center py-8">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-purple-600 mb-2"></div>
                      <p className="text-[10px] text-gray-400 font-bold uppercase">Loading</p>
                    </div>
                  ) : selectedLogArticleId && articleLogs.length > 0 ? (
                    <div className="space-y-2 max-h-80 overflow-y-auto">
                      {articleLogs.map((log, index) => (
                        <div key={log._id || log.id || index} className="border border-gray-300 rounded p-2 bg-white">
                          <div className="flex justify-between items-start gap-2 mb-1">
                            <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium ${log.action === 'Quality Inspection' ? 'bg-yellow-100 text-yellow-800' : log.action === 'Transferred to Branding' ? 'bg-purple-100 text-purple-800' : log.action === 'Transferred to Washing' ? 'bg-blue-100 text-blue-800' : log.action?.includes('M') ? 'bg-red-100 text-red-800' : 'bg-gray-100 text-gray-800'}`}>{log.action || 'ACTION'}</span>
                            <span className="text-[10px] text-gray-500 shrink-0">{log.timestamp ? new Date(log.timestamp).toLocaleString() : log.createdAt ? new Date(log.createdAt).toLocaleString() : '—'}</span>
                          </div>
                          {(log.fromFloor && log.toFloor) && <div className="text-[10px] text-gray-600">{log.fromFloor} → {log.toFloor}</div>}
                          {log.quantity > 0 && <div className="text-[10px] text-gray-600">Qty: {log.quantity}</div>}
                          {log.remarks && <div className="text-[11px] text-gray-700 mt-1">{log.remarks}</div>}
                          <div className="text-[10px] text-gray-500 mt-1">{log.userId || 'System'}</div>
                        </div>
                      ))}
                    </div>
                  ) : selectedLogArticleId && articleLogs.length === 0 ? (
                    <div className="text-center py-6">
                      <i className="ri-file-list-line text-2xl text-gray-300 block mb-1"></i>
                      <p className="text-[11px] text-gray-500">No logs for this article</p>
                    </div>
                  ) : (
                    <div className="text-center py-6">
                      <i className="ri-file-list-line text-2xl text-gray-300 block mb-1"></i>
                      <p className="text-[11px] text-gray-500">Select an article to view logs</p>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="flex justify-end mt-4 pt-3 border-t border-gray-300">
              <button onClick={closeViewModal} className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-gray-300 text-[#495057] text-[11px] font-bold rounded hover:bg-gray-50">Close</button>
            </div>
                </>
              )}
            </div>
          </div>
        </>
      )}

      {/* Transfer Modal */}
      {showTransferModal && selectedArticle && (
        <TransferModal
          isOpen={showTransferModal}
          onClose={closeTransferModal}
          articleId={selectedArticle._id || selectedArticle.id}
          articleNumber={selectedArticle.articleNumber}
          maxQuantity={selectedArticle.floorQuantities?.knitting?.completed || 0}
          currentFloor="Knitting"
          nextFloor={getNextFloor('Knitting' as FloorType, selectedArticle.linkingType) || 'Next Floor'}
          onSuccess={handleTransferSuccess}
        />
      )}

      <ArticleQrScanDrawer
        open={showArticleQrScanDrawer}
        floorLabel="Knitting"
        loading={articleQrScanLoading}
        feedback={articleQrScanFeedback}
        onClose={() => {
          setShowArticleQrScanDrawer(false);
          setArticleQrScanFeedback(null);
        }}
        onScan={handleArticleQrScan}
      />
    </div>
  );
};

export default KnittingFloorSupervisorPage;
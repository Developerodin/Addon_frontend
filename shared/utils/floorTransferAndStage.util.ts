import { toast } from "react-hot-toast";
import {
  getProductionService,
  type Article,
  type TransferAndStageArticleUpdate,
  type TransferAndStageRequest,
} from "@/shared/services/productionService";
import {
  buildStagedActiveItemsPayload,
  type ContainerActiveItem,
} from "@/shared/services/containersMasterService";

export type FloorStageRow = { article: string; quantity: number };

/**
 * Resolve Mongo article id used by container rows and progress payloads.
 */
export function getArticleStageId(article: { _id?: string; id?: string }): string {
  return String(article._id ?? article.id ?? "");
}

/**
 * Client must expose transferAndStage; Fast Refresh can keep a stale singleton.
 */
export function requireTransferAndStageClient() {
  const client = getProductionService();
  if (typeof client.transferAndStage !== "function") {
    throw new Error("This page is running an old build. Hard refresh, then submit again.");
  }
  return client;
}

/**
 * Build completed-qty article rows for Linking/Washing/Boarding/Silicon.
 */
export function buildCompletedQtyTransferArticles(
  articles: Article[],
  updateData: Record<string, { completedQuantity?: number; remarks?: string } | undefined>,
  options?: {
    shouldInclude?: (article: Article, articleId: string, update: { completedQuantity?: number; remarks?: string }) => boolean;
  }
): TransferAndStageArticleUpdate[] {
  const rows: TransferAndStageArticleUpdate[] = [];
  for (const article of articles) {
    const formId = String(article.id || article._id || "");
    const articleId = getArticleStageId(article);
    if (!formId || !articleId) continue;
    const update = updateData[formId] ?? updateData[articleId];
    if (!update) continue;
    const include = options?.shouldInclude
      ? options.shouldInclude(article, formId, update)
      : (update.completedQuantity ?? 0) > 0 || update.remarks !== (article.remarks || "");
    if (!include) continue;
    const row: TransferAndStageArticleUpdate = {
      articleId,
      remarks: update.remarks,
    };
    if ((update.completedQuantity ?? 0) > 0) {
      row.completedQuantity = update.completedQuantity;
    }
    rows.push(row);
  }
  return rows;
}

/**
 * Build Checking / Secondary Checking rows. Qty uses qualityInspection on the server.
 */
export function buildQcTransferAndStageArticles(
  articles: Article[],
  updateData: Record<string, { m1Quantity?: number; remarks?: string } | undefined>,
  transferM2M3M4: Record<string, { m2?: number; m3?: number; m4?: number } | undefined>
): TransferAndStageArticleUpdate[] {
  const rows: TransferAndStageArticleUpdate[] = [];
  for (const article of articles) {
    const formId = String(article.id || article._id || "");
    const articleId = getArticleStageId(article);
    if (!formId || !articleId) continue;
    const update = updateData[formId] ?? updateData[articleId];
    if (!update) continue;
    const transfer = transferM2M3M4[formId] ?? transferM2M3M4[articleId];
    const m1Delta = update.m1Quantity ?? 0;
    const m2Delta = transfer?.m2 ?? 0;
    const m3Delta = transfer?.m3 ?? 0;
    const m4Delta = transfer?.m4 ?? 0;
    const hasQtyChange = m1Delta > 0 || m2Delta > 0 || m3Delta > 0 || m4Delta > 0;
    const remarksChanged = update.remarks !== (article.remarks || "");
    if (!hasQtyChange && !remarksChanged) continue;
    const row: TransferAndStageArticleUpdate = {
      articleId,
      remarks: update.remarks,
    };
    if (hasQtyChange) {
      row.qualityInspection = true;
      row.inspectedQuantity = m1Delta + m2Delta + m3Delta + m4Delta;
      row.m1Quantity = m1Delta;
      row.m2Quantity = m2Delta;
      row.m3Quantity = m3Delta;
      row.m4Quantity = m4Delta;
    }
    rows.push(row);
  }
  return rows;
}

/**
 * Build brand-transfer rows for Branding / Re-Boarding / Dispatch.
 */
export function buildBrandTransferAndStageArticles(
  articles: Article[],
  updateData: Record<string, { remarks?: string; transferItems?: Array<{ transferred?: number; styleCode?: string; brand?: string }> } | undefined>,
  userId: string,
  toValidItems: (article: Article, items: Array<{ transferred?: number; styleCode?: string; brand?: string }>) => Array<{ transferred: number; styleCode?: string; brand?: string }>
): TransferAndStageArticleUpdate[] {
  const rows: TransferAndStageArticleUpdate[] = [];
  for (const article of articles) {
    const formId = String(article.id || article._id || "");
    const articleId = getArticleStageId(article);
    if (!formId || !articleId) continue;
    const update = updateData[formId] ?? updateData[articleId];
    if (!update) continue;
    const validItems = toValidItems(article, update.transferItems ?? []);
    const remarksChanged = update.remarks !== (article.remarks || "");
    if (validItems.length === 0 && !remarksChanged) continue;
    rows.push({
      articleId,
      remarks: update.remarks,
      userId,
      floorSupervisorId: userId,
      ...(validItems.length > 0 ? { transferredData: validItems } : {}),
    });
  }
  return rows;
}

/**
 * One request: persist floor articles and stage the outbound container.
 * Server restores both if either write fails.
 */
export async function submitFloorTransferAndStage(params: {
  floor: string;
  orderId: string;
  articles: TransferAndStageArticleUpdate[];
  barcode: string;
  activeFloor: string;
  existingItems?: ContainerActiveItem[];
  newRows: FloorStageRow[];
  replace?: boolean;
  addItem?: { article: string; quantity: number };
}): Promise<void> {
  const client = requireTransferAndStageClient();
  const payload: TransferAndStageRequest = {
    articles: params.articles,
    container: {
      barcode: params.barcode,
      activeFloor: params.activeFloor,
    },
  };

  if (params.addItem) {
    payload.container.addItem = params.addItem;
  } else {
    const staged = buildStagedActiveItemsPayload(params.existingItems, params.newRows, {
      replace: params.replace,
    });
    if (!staged.ok) {
      throw new Error(
        staged.reason === "duplicate-article"
          ? "Article already in this container. Use another container or clear it first."
          : "Invalid container items"
      );
    }
    payload.container.activeItems = staged.activeItems;
  }

  if (!params.articles.length) {
    throw new Error("No article updates to submit with this container");
  }

  const response = await client.transferAndStage(params.floor, params.orderId, payload);
  if (!response.success) {
    throw new Error(response.error?.message || "Failed to update order and stage container");
  }
}

/**
 * Toast helper for container submit failures.
 */
export function toastTransferAndStageError(err: unknown): void {
  const msg = err instanceof Error ? err.message : String(err);
  if (msg.includes("404")) toast.error("Container not found");
  else toast.error(msg);
}

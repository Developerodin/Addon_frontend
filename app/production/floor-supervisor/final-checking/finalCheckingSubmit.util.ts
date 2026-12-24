import type { Article, ArticleProcess, TransferAndStageArticleUpdate } from "@/shared/services/productionService";
import type { BrandTransferLine } from "@/shared/utils/brandTransfer.util";
import { prepareBrandTransferItemsForSubmit } from "@/shared/utils/brandTransfer.util";
import {
  articleHasFloorInProcess,
  formatProcessFlowLabel,
  type LinkingType,
} from "@/shared/utils/productionUtils";

/** Fetch product processes for articles missing them on the floor-order payload. */
export async function ensureArticlesHaveProcesses(
  articles: Article[],
  fetchProcesses: (articleId: string) => Promise<ArticleProcess[] | null>
): Promise<Article[]> {
  const enriched = await Promise.all(
    articles.map(async (article) => {
      if (article.processes?.length) return article;
      const articleId = article._id ?? article.id;
      if (!articleId) return article;
      const processes = await fetchProcesses(articleId);
      if (!processes?.length) return article;
      return { ...article, processes };
    })
  );
  return enriched;
}

/** Snapshot of a successful article update for compensation / revert. */
export type FinalCheckingSubmitSnapshot = {
  articleId: string;
  transferItems: BrandTransferLine[];
  m1Quantity: number;
  m2Quantity: number;
  m3Quantity: number;
  m4Quantity: number;
};

type UpdateDataEntry = {
  remarks: string;
  m1Quantity: number;
  m2Quantity: number;
  m3Quantity: number;
  m4Quantity: number;
  repairStatus: "Not Required" | "In Review" | "Repaired" | "Rejected";
  repairRemarks: string;
  transferItems: Array<{ transferred: number; styleCode?: string; brand?: string }>;
};

type TransferM2M3M4Entry = { m2: number; m3: number; m4: number };

/**
 * Floor article-view rows are lean: only Mongo `_id` is present, and the client copies that into `id`.
 * GET /orders/:id keeps the business `id` (ART…) and Mongo `_id`.
 * Treat either as the same article so the edit drawer is not empty on the first click.
 */
export function articleMatchesSelectedId(
  article: { id?: string | null; _id?: string | null },
  selectedId: string | null | undefined
): boolean {
  if (!selectedId) return false;
  const target = String(selectedId);
  const businessId = article.id != null ? String(article.id) : "";
  const mongoId = article._id != null ? String(article._id) : "";
  return (businessId.length > 0 && businessId === target) || (mongoId.length > 0 && mongoId === target);
}

/**
 * Keep the clicked article when opening from article view; otherwise return the full order.
 */
export function filterArticlesBySelectedId(articles: Article[], selectedArticleId: string | null): Article[] {
  if (!selectedArticleId) return articles;
  return articles.filter((article) => articleMatchesSelectedId(article, selectedArticleId));
}

/**
 * Resolve which articles are in scope for submit (drawer filter or explicit list).
 */
export function resolveArticlesToSubmit(
  orderArticles: Article[],
  selectedArticleId: string | null,
  explicit?: Article[]
): Article[] {
  if (explicit?.length) return explicit;
  return filterArticlesBySelectedId(orderArticles, selectedArticleId);
}

/**
 * Returns an error message when an article with pending changes is not on Final Checking process flow.
 */
export function validateFinalCheckingProcessFlow(
  articles: Article[],
  updateData: Record<string, UpdateDataEntry | undefined>,
  transferM2M3M4: Record<string, TransferM2M3M4Entry | undefined>,
  getTransferTotal: (items: Array<{ transferred?: number }>) => number
): string | null {
  for (const article of articles) {
    const articleId = article.id ?? article._id;
    if (!articleId) continue;
    const update = updateData[articleId];
    if (!update) continue;

    const transferTotal = getTransferTotal(update.transferItems ?? []);
    const transfer = transferM2M3M4[articleId];
    const m1QcDelta = transferTotal > 0 ? transferTotal : (update.m1Quantity ?? 0);
    const m2Delta = transfer?.m2 ?? 0;
    const m3Delta = transfer?.m3 ?? 0;
    const m4Delta = transfer?.m4 ?? 0;
    const hasQtyChange = m1QcDelta > 0 || m2Delta > 0 || m3Delta > 0 || m4Delta > 0;
    const hasTransfer = transferTotal > 0;
    const hasOtherChange =
      update.remarks !== (article.remarks || "") ||
      update.repairStatus !== (article.repairStatus || "Not Required") ||
      update.repairRemarks !== (article.repairRemarks || "");

    if (!hasQtyChange && !hasTransfer && !hasOtherChange) continue;

    const linkingType = article.linkingType as LinkingType | undefined;
    if (!articleHasFloorInProcess(article.processes, "Final Checking", linkingType)) {
      const flow = formatProcessFlowLabel(article.processes, linkingType);
      const flowHint =
        flow === "unknown"
          ? "Could not load product process — refresh and retry, or check product setup for this factory code"
          : flow;
      return `${article.articleNumber ?? articleId}: Final Checking is not in this product's process flow. Expected flow: ${flowHint}`;
    }
  }
  return null;
}

/**
 * Build Final Checking progress payloads for the combined transfer-and-stage API.
 * Throws when a transfer row is missing brand or received work.
 */
export function buildFinalCheckingTransferAndStageArticles(
  articles: Article[],
  updateData: Record<string, UpdateDataEntry | undefined>,
  transferM2M3M4: Record<string, TransferM2M3M4Entry | undefined>,
  userId: string,
  getTransferTotal: (items: Array<{ transferred?: number }>) => number
): TransferAndStageArticleUpdate[] {
  const rows: TransferAndStageArticleUpdate[] = [];
  for (const article of articles) {
    const articleId = String(article._id || article.id || "");
    const formId = String(article.id || article._id || "");
    if (!articleId || !formId) continue;
    const update = updateData[formId] ?? updateData[articleId];
    if (!update) continue;
    const transfer = transferM2M3M4[formId] ?? transferM2M3M4[articleId];
    const transferTotal = getTransferTotal(update.transferItems ?? []);
    const m1QcDelta = transferTotal > 0 ? transferTotal : (update.m1Quantity ?? 0);
    const m2Delta = transfer?.m2 ?? 0;
    const m3Delta = transfer?.m3 ?? 0;
    const m4Delta = transfer?.m4 ?? 0;
    const hasQtyChange = m1QcDelta > 0 || m2Delta > 0 || m3Delta > 0 || m4Delta > 0;
    const validItems = prepareBrandTransferItemsForSubmit(
      update.transferItems ?? [],
      transferTotal,
      article.floorQuantities?.finalChecking?.receivedData as BrandTransferLine[],
      article.floorQuantities?.finalChecking?.transferredData as BrandTransferLine[]
    );
    if (transferTotal > 0 && validItems.length === 0) {
      throw new Error("Transfer requires a brand. Select brand or ensure received brand breakdown exists.");
    }
    const hasTransfer = validItems.length > 0;
    const hasProgressChange =
      update.remarks !== (article.remarks || "") ||
      hasTransfer ||
      update.repairStatus !== article.repairStatus ||
      update.repairRemarks !== (article.repairRemarks || "");
    if (!hasProgressChange && !hasQtyChange) continue;
    if (hasTransfer && (article.floorQuantities?.finalChecking?.received ?? 0) <= 0) {
      throw new Error("Transfer requires received work. Accept the container first (scan container → Accept Article Quantity).");
    }
    rows.push({
      articleId,
      remarks: update.remarks,
      repairStatus: update.repairStatus,
      repairRemarks: update.repairRemarks,
      userId,
      floorSupervisorId: userId,
      ...(hasTransfer ? { transferredData: validItems } : {}),
      ...(hasQtyChange && m1QcDelta > 0 ? { m1Quantity: m1QcDelta } : {}),
      ...(hasQtyChange && m2Delta > 0 ? { m2Quantity: m2Delta } : {}),
      ...(hasQtyChange && m3Delta > 0 ? { m3Quantity: m3Delta } : {}),
      ...(hasQtyChange && m4Delta > 0 ? { m4Quantity: m4Delta } : {}),
    });
  }
  return rows;
}

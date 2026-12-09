"use client";

import { useEffect, useState } from "react";
import type { Article } from "@/shared/services/productionService";
import { productionService } from "@/shared/services/productionService";
import { productService } from "@/shared/services/productService";
import { articleHasFloorInProcess } from "@/shared/utils/productionUtils";
import {
  brandDisplayKey,
  buildBrandOptionsFromRows,
  normalizeBrand,
} from "@/shared/utils/brandTransfer.util";

export interface CatalogBrandChoice {
  brand: string;
  styleCode: string;
}

const MONGO_ID = /^[a-fA-F0-9]{24}$/;

/**
 * Form id used by the update drawer (`id` first, then Mongo `_id`).
 */
function articleFormId(article: Article): string {
  return String(article.id || article._id || "");
}

/**
 * Mongo id for GET /articles/:id/processes. Business ids (ART…) are not valid.
 */
function articleMongoId(article: Article): string {
  const mongo = String(article._id || "");
  if (MONGO_ID.test(mongo)) return mongo;
  const id = String(article.id || "");
  return MONGO_ID.test(id) ? id : "";
}

/**
 * One brand, with the newest style code for that brand.
 * `createdAt` wins. When it is missing, the last linked code is used.
 */
export function buildLatestBrandOptionsFromProduct(
  styleCodes: Array<{ styleCode?: string; brand?: string; createdAt?: string | Date | null }> | undefined
): CatalogBrandChoice[] {
  const best = new Map<string, CatalogBrandChoice & { at: number; index: number }>();
  (styleCodes ?? []).forEach((entry, index) => {
    const brand = brandDisplayKey(entry?.brand);
    const styleCode = brandDisplayKey(entry?.styleCode);
    if (!brand || !styleCode) return;
    const key = normalizeBrand(brand);
    const created = entry?.createdAt != null ? new Date(entry.createdAt).getTime() : Number.NaN;
    const at = Number.isFinite(created) ? created : Number.NEGATIVE_INFINITY;
    const prev = best.get(key);
    if (!prev || at > prev.at || (at === prev.at && index > prev.index)) {
      best.set(key, { brand, styleCode, at, index });
    }
  });
  return Array.from(best.values()).map(({ brand, styleCode }) => ({ brand, styleCode }));
}

/**
 * When the product process has no Branding floor and received lines have no brand,
 * load item style codes and keep only the latest code per brand.
 */
export function useFinalCheckingCatalogBrands(open: boolean, articles: Article[]): {
  byArticleId: Record<string, CatalogBrandChoice[]>;
  loading: boolean;
} {
  const [byArticleId, setByArticleId] = useState<Record<string, CatalogBrandChoice[]>>({});
  const [loading, setLoading] = useState(false);
  const articleKey = articles.map((article) => `${articleFormId(article)}:${article.articleNumber ?? ""}`).join("|");

  useEffect(() => {
    if (!open || articles.length === 0) {
      setByArticleId({});
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);

    const load = async () => {
      const next: Record<string, CatalogBrandChoice[]> = {};
      await Promise.all(
        articles.map(async (article) => {
          const formId = articleFormId(article);
          if (!formId) return;
          const fc = article.floorQuantities?.finalChecking;
          const fromFloor = buildBrandOptionsFromRows(
            fc?.receivedData as Array<{ transferred?: number; brand?: string }> | undefined,
            fc?.transferredData as Array<{ transferred?: number; brand?: string }> | undefined
          );
          if (fromFloor.options.length > 0) return;

          const mongoId = articleMongoId(article);
          if (!mongoId) return;
          try {
            const procRes = await productionService.getArticleProcesses(mongoId);
            const processes = procRes.success ? procRes.data?.processes : article.processes;
            if (!processes?.length) return;
            if (articleHasFloorInProcess(processes, "Branding", article.linkingType)) return;

            const factoryCode = article.articleNumber?.trim();
            if (!factoryCode) return;
            const product = await productService.getByCode(factoryCode);
            const choices = buildLatestBrandOptionsFromProduct(product?.styleCodes);
            if (choices.length === 0) return;
            next[formId] = choices;
            const mongo = String(article._id || "");
            if (mongo && mongo !== formId) next[mongo] = choices;
          } catch (error) {
            console.error(`Failed to load catalog brands for ${article.articleNumber || formId}:`, error);
          }
        })
      );
      if (!cancelled) setByArticleId(next);
    };

    load()
      .catch((error) => {
        console.error("Failed to load final checking catalog brands:", error);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [open, articleKey, articles]);

  return { byArticleId, loading };
}

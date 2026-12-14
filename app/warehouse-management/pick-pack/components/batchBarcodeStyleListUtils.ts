/** One pick-list row available for barcode printing. */
export interface BatchBarcodeStyleOption {
  styleCode: string;
  /** Pair/article sku; differs from styleCode for multipair children. */
  skuCode?: string;
  size?: string;
  shade?: string;
  /** Labels to print (pack count for multipair, picked qty for single). */
  pickedQty: number;
  /** True when this option represents a collapsed multipair pack. */
  isMultiPair?: boolean;
}

/**
 * True when a batch line is a multipair child (pair sku ≠ child style).
 * @param item - Batch pick row
 */
export function isMultiPairStyleOption(item: {
  styleCode?: string;
  skuCode?: string;
}): boolean {
  const sku = String(item.skuCode || "").trim();
  const style = String(item.styleCode || "").trim();
  return Boolean(sku && style && sku !== style);
}

/**
 * Collapse multipair children into one selectable option per pair sku.
 * Single-pair rows stay as-is. Multipair pickedQty = complete packs (min child qty).
 * @param items - Raw batch lines with draft/saved picked qty
 */
export function groupBarcodeStyleOptions(
  items: Array<{
    styleCode: string;
    skuCode?: string;
    size?: string;
    shade?: string;
    pickedQty: number;
  }>,
): BatchBarcodeStyleOption[] {
  const singles: BatchBarcodeStyleOption[] = [];
  const multiMap = new Map<
    string,
    { skuCode: string; size?: string; shades: string[]; qtys: number[] }
  >();

  for (const item of items) {
    const pickedQty = Math.max(0, Number(item.pickedQty || 0));
    if (!isMultiPairStyleOption(item)) {
      singles.push({
        styleCode: item.styleCode,
        skuCode: item.skuCode || item.styleCode,
        size: item.size,
        shade: item.shade,
        pickedQty,
        isMultiPair: false,
      });
      continue;
    }

    const sku = String(item.skuCode || "").trim();
    const size = String(item.size || "").trim();
    const key = `${sku}||${size}`;
    const existing = multiMap.get(key);
    if (existing) {
      existing.qtys.push(pickedQty);
      if (item.shade) existing.shades.push(item.shade);
    } else {
      multiMap.set(key, {
        skuCode: sku,
        size: item.size,
        shades: item.shade ? [item.shade] : [],
        qtys: [pickedQty],
      });
    }
  }

  const multis: BatchBarcodeStyleOption[] = [...multiMap.values()].map((group) => ({
    styleCode: group.skuCode,
    skuCode: group.skuCode,
    size: group.size,
    shade: [...new Set(group.shades)].join(" / ") || undefined,
    pickedQty: group.qtys.length ? Math.min(...group.qtys) : 0,
    isMultiPair: true,
  }));

  return [...singles, ...multis];
}

/** Page-size choices for the style-code picker list. */
export const STYLE_LIST_PAGE_SIZE_OPTIONS = [25, 50, 100] as const;

export type StyleListPageSize = (typeof STYLE_LIST_PAGE_SIZE_OPTIONS)[number];

/**
 * Builds a lowercase search string from style metadata fields.
 * @param item - Style row with code, size, and shade
 */
export function buildStyleSearchHaystack(item: BatchBarcodeStyleOption): string {
  return [item.styleCode, item.size, item.shade].filter(Boolean).join(" ").toLowerCase();
}

/**
 * Filters style rows by a case-insensitive search term across code, size, and shade.
 * @param styles - Styles with picked qty > 0
 * @param searchTerm - Raw search input
 */
export function filterSelectableStyles(
  styles: BatchBarcodeStyleOption[],
  searchTerm: string,
): BatchBarcodeStyleOption[] {
  const term = searchTerm.trim().toLowerCase();
  if (!term) return styles;
  return styles.filter((item) => buildStyleSearchHaystack(item).includes(term));
}

/**
 * Returns one page of style rows for client-side pagination.
 * @param rows - Full filtered list
 * @param page - 1-based page index
 * @param pageSize - Rows per page
 */
export function paginateStyleRows<T>(rows: T[], page: number, pageSize: number): T[] {
  const safePage = Math.max(1, page);
  const start = (safePage - 1) * pageSize;
  return rows.slice(start, start + pageSize);
}

/**
 * Computes total pages for a style list (minimum 1).
 * @param totalRows - Number of filtered rows
 * @param pageSize - Rows per page
 */
export function getStyleListTotalPages(totalRows: number, pageSize: number): number {
  if (totalRows <= 0) return 1;
  return Math.max(1, Math.ceil(totalRows / pageSize));
}

/**
 * Finds the 1-based page that contains a style code in the filtered list.
 * @param styles - Filtered style rows
 * @param styleCode - Selected style code
 * @param pageSize - Rows per page
 */
export function findStyleListPage(
  styles: BatchBarcodeStyleOption[],
  styleCode: string,
  pageSize: number,
): number {
  const index = styles.findIndex((item) => item.styleCode === styleCode);
  if (index < 0) return 1;
  return Math.floor(index / pageSize) + 1;
}

/**
 * Formats style metadata for compact list subtitles.
 * @param item - Style row
 */
export function formatStyleMeta(item: BatchBarcodeStyleOption): string {
  const kind = item.isMultiPair ? "Multi-pair" : "";
  const meta = [kind, item.size, item.shade].filter(Boolean).join(" · ");
  return meta || "—";
}

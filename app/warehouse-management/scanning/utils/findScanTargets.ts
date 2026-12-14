import type { ScanSessionItem } from "@/shared/services/whmsFulfilmentService";
import { isMultiPairScanItem, resolvePairStyleCode } from "./scanSessionDisplayGroups";

/**
 * All multipair siblings sharing a pair key.
 * @param items - Session items
 * @param pairKey - Pair style code
 */
export function multipairSiblings(
  items: ScanSessionItem[],
  pairKey: string,
): ScanSessionItem[] {
  const key = String(pairKey || "").trim();
  if (!key) return [];
  return items.filter((row) => resolvePairStyleCode(row) === key);
}

/**
 * Resolve which scan rows a barcode should update (mirrors backend findScanTargets).
 * @param items - Session items
 * @param barcode - Scanned value
 */
export function findClientScanTargets(
  items: ScanSessionItem[],
  barcode: string,
): ScanSessionItem[] {
  const list = items || [];
  const code = String(barcode || "").trim();
  if (!code || !list.length) return [];

  const byPairEan = list.find((row) => String(row.pairEanCode || "").trim() === code);
  if (byPairEan && isMultiPairScanItem(byPairEan)) {
    return multipairSiblings(list, resolvePairStyleCode(byPairEan));
  }

  const byPairStyle = list.find(
    (row) =>
      String(row.pairStyleCode || "").trim() === code ||
      (isMultiPairScanItem(row) && String(row.skuCode || "").trim() === code),
  );
  if (byPairStyle) {
    return multipairSiblings(list, resolvePairStyleCode(byPairStyle));
  }

  const single =
    list.find((row) => String(row.eanCode || "").trim() === code) ||
    list.find((row) => String(row.styleCode || "").trim() === code) ||
    list.find((row) => String(row.skuCode || "").trim() === code);

  return single ? [single] : [];
}

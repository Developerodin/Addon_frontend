import type { SupplierYarnDetail } from "@/shared/services/supplierService";

/** Shade status stored on a brand/supplier yarn row. Missing means active. */
export type ShadeStatus = "active" | "inactive";

export interface ShadeLineRef {
  id?: string;
  yarnName?: string;
  yarnId?: string;
  yarnCatalogId?: string;
  shadeCode?: string;
}

/**
 * Legacy rows with no shadeStatus stay orderable.
 * @param detail - Supplier yarn detail, or a partial payload
 * @returns True when the shade can be newly selected on a purchase order
 */
export function isSupplierShadeActive(
  detail: { shadeStatus?: string | null; isActive?: boolean | null } | null | undefined,
): boolean {
  if (!detail) return true;
  if (detail.isActive === false) return false;
  return detail.shadeStatus !== "inactive";
}

/**
 * @param value - Raw status from the API or a form control
 * @returns Concrete status; anything other than inactive is active
 */
export function normalizeShadeStatus(value: unknown): ShadeStatus {
  return value === "inactive" ? "inactive" : "active";
}

/**
 * @param value - Catalog id in string or populated form
 * @returns Trimmed id, or empty
 */
function catalogId(value: unknown): string {
  if (value == null || value === "") return "";
  if (typeof value === "object") {
    const record = value as { _id?: unknown; id?: unknown };
    if (record._id) return String(record._id).trim();
    if (record.id) return String(record.id).trim();
    return "";
  }
  return String(value).trim();
}

/**
 * @param value - Shade text
 * @returns Lowercased trimmed shade
 */
function norm(value: unknown): string {
  return String(value ?? "").trim().toLowerCase();
}

/**
 * Shade string carried on a supplier yarn row.
 * @param detail - Supplier yarn detail
 * @returns Normalized shade
 */
function detailShade(detail: SupplierYarnDetail): string {
  const raw = detail.shadeNumber || (detail as { shadeCode?: string }).shadeCode || (detail as { shade?: string }).shade;
  return norm(raw);
}

/**
 * Supplier rows that are this yarn and this shade.
 * A shade with no yarn identity yet matches on shade alone.
 * @param yarnDetails - Brand/supplier yarn rows
 * @param item - PO line
 * @returns Matching rows
 */
export function matchingShadeDetails(
  yarnDetails: SupplierYarnDetail[],
  item: ShadeLineRef,
): SupplierYarnDetail[] {
  const details = Array.isArray(yarnDetails) ? yarnDetails : [];
  const shade = norm(item.shadeCode);
  const yarn = norm(item.yarnName);
  const catalog = catalogId(item.yarnCatalogId || item.yarnId);
  const shadeMatches = details.filter((detail) => detailShade(detail) === shade);

  if (catalog || yarn) {
    return shadeMatches.filter((detail) => {
      const detailCatalog = catalogId(detail.yarnCatalogId);
      if (catalog && detailCatalog && catalog === detailCatalog) return true;
      return Boolean(yarn && norm(detail.yarnName) === yarn);
    });
  }

  return shade ? shadeMatches : [];
}

/**
 * True when every supplier row for this yarn+shade is inactive.
 * @param item - PO line
 * @param yarnDetails - Brand/supplier yarn rows
 * @returns True when the shade must not be newly ordered
 */
export function isInactiveShadeLine(item: ShadeLineRef, yarnDetails: SupplierYarnDetail[]): boolean {
  const matches = matchingShadeDetails(yarnDetails, item);
  if (!matches.length) return false;
  return matches.every((detail) => !isSupplierShadeActive(detail));
}

/**
 * @param a - Line
 * @param b - Line
 * @returns True when both refer to the same yarn and shade
 */
function sameYarnAndShade(a: ShadeLineRef, b: ShadeLineRef): boolean {
  if (norm(a.shadeCode) !== norm(b.shadeCode)) return false;
  const catA = catalogId(a.yarnCatalogId || a.yarnId);
  const catB = catalogId(b.yarnCatalogId || b.yarnId);
  if (catA && catB) return catA === catB;
  const nameA = norm(a.yarnName);
  const nameB = norm(b.yarnName);
  return Boolean(nameA && nameB && nameA === nameB);
}

/**
 * Blocks a new line whose yarn exists only on inactive shades, even if shade was left blank.
 * @param item - Current PO line
 * @param yarnDetails - Brand/supplier yarn rows
 * @param savedLines - Lines as loaded on the form
 * @returns Message, or null when the yarn still has an active shade or the line is already saved
 */
export function inactiveYarnOnlyMessage(
  item: ShadeLineRef,
  yarnDetails: SupplierYarnDetail[],
  savedLines: ShadeLineRef[] = [],
): string | null {
  const yarn = norm(item.yarnName);
  if (!yarn) return null;
  const named = (yarnDetails || []).filter((detail) => norm(detail.yarnName) === yarn);
  if (!named.length || named.some((detail) => isSupplierShadeActive(detail))) return null;

  const saved = savedLines.find((line) => line.id && item.id && line.id === item.id);
  if (saved && sameYarnAndShade(saved, item)) return null;

  return `Yarn "${String(item.yarnName).trim()}" has no active shade and cannot be ordered`;
}

/**
 * Error when this line newly uses an inactive shade. Saved lines keep their shade.
 * @param item - Current PO line
 * @param yarnDetails - Brand/supplier yarn rows
 * @param savedLines - Lines as loaded on the form (edit) 
 * @returns Message, or null when the line may be saved
 */
export function inactiveShadeOrderMessage(
  item: ShadeLineRef,
  yarnDetails: SupplierYarnDetail[],
  savedLines: ShadeLineRef[] = [],
): string | null {
  if (!isInactiveShadeLine(item, yarnDetails)) return null;

  const saved = savedLines.find((line) => line.id && item.id && line.id === item.id);
  if (saved && sameYarnAndShade(saved, item)) return null;

  const shadeLabel = String(item.shadeCode ?? "").trim() || "(blank)";
  const yarnLabel = String(item.yarnName ?? "").trim() || "this yarn";
  return `Shade "${shadeLabel}" for ${yarnLabel} is inactive and cannot be ordered`;
}

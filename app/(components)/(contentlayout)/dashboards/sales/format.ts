export {
  daySpan,
  formatAxisDate,
  istToday,
  MAX_RANGE_DAYS,
  monthStart,
  shiftIsoDate,
} from "../production/dates";

/**
 * Formats a quantity with Indian grouping.
 * @param value Piece or order count
 */
export function formatQty(value: number): string {
  return new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(value || 0);
}

/**
 * Turns a hyphenated status into words.
 * @param value Raw enum
 */
export function labelize(value: string): string {
  return value.replace(/[-_]/g, " ");
}
